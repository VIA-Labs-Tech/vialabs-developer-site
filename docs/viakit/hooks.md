---
sidebar_position: 9
sidebar_label: Hooks
title: viakit Hooks Reference
description: Every React hook in @viakit/react — what it returns, when it re-renders, and how to use it.
---

# viakit Hooks Reference

All hooks come from `@viakit/react` and must be used **inside `CoreProvider`**. They read the core's stores and hand you its actions. Outside the provider they throw `CONFIG_INVALID`.

```tsx
import { useBridge, useWallets } from '@viakit/react'
```

---

## Overview

| Group                                | Hooks                                                                |
| ------------------------------------ | -------------------------------------------------------------------- |
| [Core](#core)                        | `useCore`, `useStore`                                                |
| [Wallets](#wallets)                  | `useWallets`, `useWallet`, `usePreferred`                            |
| [Families](#families)                | `useFamilies`                                                        |
| [Balances](#balances)                | `useBalances`, `useBalance`                                          |
| [Chains & Network](#chains--network) | `useChains`, `useChain`, `useChainLookup`, `useNetwork`, `useRoutes` |
| [Bridge](#bridge)                    | `useBridge`, `useBridgeUrl`                                          |
| [Transfers](#transfers)              | `useTransfers`, `useTransfer`, `useTransferDisplay`                  |
| [UI](#ui)                            | `useWalletDrawer`, `useTransferView`, `useToast`, `useAppearance`    |

---

## Core

### `useCore()`

Returns the core you passed to `CoreProvider`. Use it for anything that has no hook of its own, such as events or links.

```tsx
import { useEffect } from 'react'
import { useCore } from '@viakit/react'

export function Analytics() {
  const core = useCore()
  useEffect(() => core.on('transfer:delivered', (transfer) => console.log('delivered', transfer.id)), [core])
  return null
}
```

### `useStore(store, select?, equals?)`

Reads any store, and re-renders only when the selected value changes. Use it when a hook below gives you more than you need.

```tsx
import { useCore, useStore } from '@viakit/react'

export function QuoteCount() {
  const core = useCore()
  const count = useStore(core.bridge, (state) => state.quotes.length)
  return <span>{count} routes</span>
}
```

**Parameters:**

- `store` — any store of the core: `core.bridge`, `core.wallets`, `core.transfers`…
- `select` — picks the part you need. Leave it out for the whole value
- `equals` — decides whether the picked value changed. Defaults to `Object.is`. Pass `shallowEqual` from `@viakit/core` when you return a new array or object

---

## Wallets

### `useWallets()`

Everything about wallets: what is connected, what can be connected, and the actions.

| Field                  | Type                    | What it is                                                                                         |
| ---------------------- | ----------------------- | -------------------------------------------------------------------------------------------------- |
| `connected`            | `SessionState[]`        | Every connected wallet, all families                                                               |
| `families`             | `FamilyWallets[]`       | Wallets per chain family, see below                                                                |
| `needsReconnect`       | `WalletOffer[]`         | Connected last time, one click away                                                                |
| `restoring`            | `boolean`               | Saved wallets are still being brought back. Until it is `false`, "nothing connected" isn't certain |
| `pairing`              | `Pairing \| null`       | A phone connection waiting for its QR code to be scanned                                           |
| `connect(wallet)`      | `Promise<SessionState>` | Connects a wallet. Rejects if the user declines                                                    |
| `cancel(wallet)`       | `void`                  | Gives up on a connection in progress                                                               |
| `disconnect(wallet)`   | `Promise<void>`         | Disconnects it                                                                                     |
| `setPreferred(wallet)` | `void`                  | Gives it the star                                                                                  |

Each entry in `families` has:

- `family` — `{ id, name }`, for example `evm` and `EVM`
- `available` — installed and not connected
- `recommended` — not installed, with an install link
- `sessions` — connected
- `preferred` — the one the core uses

**Re-renders** on any wallet change.

```tsx
import { useWallets } from '@viakit/react'

export function WalletButtons() {
  const { families, connect } = useWallets()
  return families.map(({ family, available }) => (
    <section key={family.id}>
      <h3>{family.name}</h3>
      {available.map(({ wallet, connecting }) => (
        <button key={wallet.id} disabled={connecting} onClick={() => connect(wallet).catch(() => {})}>
          {wallet.name}
        </button>
      ))}
    </section>
  ))
}
```

A connected wallet (`SessionState`) has:

- `wallet` — `{ id, name, icon, family }`
- `address` — the active address
- `accounts` — every address the wallet shares with the app
- `network` — `ok` says whether the wallet can be used where it is now, `expected` lists the chains it should be on
- `chains` — the chains it can act on
- `fee` — the token it pays fees with where it is now

### `useWallet(key)`

One connected wallet by its key, `family/id`. Returns `undefined` when it isn't connected.

```tsx
import { useWallet } from '@viakit/react'

export function MetaMaskAddress() {
  const metamask = useWallet('evm/metamask')
  return <span>{metamask?.address ?? 'Not connected'}</span>
}
```

**Re-renders** when that wallet changes.

### `usePreferred(family)`

The preferred wallet of a chain family, or `undefined`. Pass the family from a chain or a wallet.

```tsx
import { useChain, usePreferred } from '@viakit/react'
import type { Family } from '@viakit/types'

function Sender({ family }: { family: Family }) {
  const wallet = usePreferred(family)
  return <span>{wallet ? `Sending from ${wallet.wallet.name}` : `Connect an ${family.name} wallet`}</span>
}

export function FujiSender() {
  const fuji = useChain(43113)
  return fuji ? <Sender family={fuji.family} /> : null
}
```

---

## Families

### `useFamilies()`

Each chain family you loaded, with a client to read its chains and the connected wallet to sign with.

```tsx
import { useFamilies } from '@viakit/react'

export function Account() {
  const { evm } = useFamilies()
  const fuji = evm.client(43113)
  const log = async () => {
    if (evm.wallet) console.log(await fuji.getCode({ address: evm.wallet.address as `0x${string}` }))
  }
  return <button onClick={() => log().catch(console.error)}>{evm.wallet?.address ?? 'Not connected'}</button>
}
```

| Field                   | What it is                                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------------------------- |
| `client(chain)`         | Reads a chain, with no wallet. `evm` takes a chain ID, the others a network name such as `'preprod'` |
| `wallet`                | The preferred connected wallet with its own API, or `undefined`                                      |
| `wallets`               | Every connected wallet of the family                                                                 |
| `walletClient(chainId)` | EVM only. viem's wallet client, or `undefined`                                                       |

**Re-renders** on any wallet change. [Use as a Wallet Kit](/docs/viakit/wallet-kit) has every family's client and wallet, with examples.

---

## Balances

### `useBalances(filter?)`

The balances of the connected wallets, narrowed by any of `chain`, `token` and `owner`.

| Field       | Type        | What it is                            |
| ----------- | ----------- | ------------------------------------- |
| `balances`  | `Balance[]` | `{ token, owner, amount, updatedAt }` |
| `loading`   | `boolean`   | A read is in progress                 |
| `refresh()` | `void`      | Reads everything again now            |

Balances refresh every 30 seconds while a component using them is mounted.

```tsx
import { Amount, useBalances } from '@viakit/react'

export function Holdings() {
  const { balances } = useBalances()
  return (
    <ul>
      {balances
        .filter((balance) => balance.amount.value > 0n)
        .map(({ token, owner, amount }) => (
          <li key={`${token.chain.id}-${token.id}-${owner}`}>
            <Amount amount={amount} symbol={token.symbol} /> on {token.chain.name}
          </li>
        ))}
    </ul>
  )
}
```

:::tip Amounts are exact
An amount is `{ value, decimals }`, where `value` is a `bigint`. Show it with `<Amount />`, or turn it into text with `formatUnits(value, decimals)` from `@viakit/core`.
:::

### `useBalance(token, owner)`

One balance. Returns `undefined` while it is unknown, which is not the same as zero. Both arguments may be `undefined`, so you can pass values that aren't there yet.

```tsx
import { Amount, useBalance, useBridge } from '@viakit/react'

export function SourceBalance() {
  const { selection } = useBridge()
  const balance = useBalance(selection.from?.token, selection.sender)
  return balance ? <Amount amount={balance.amount} symbol={balance.token.symbol} /> : <span>—</span>
}
```

---

## Chains & Network

### `useChains()`

What is loaded on the current network.

| Field     | Type                     | What it is                                                          |
| --------- | ------------------------ | ------------------------------------------------------------------- |
| `network` | `'mainnet' \| 'testnet'` | The current network                                                 |
| `chains`  | `Chain[]`                | Its chains                                                          |
| `tokens`  | `Token[]`                | Every token the core knows on them                                  |
| `bridges` | `Record<string, string>` | Names of its bridges by ID, so you can show `bridges[quote.bridge]` |

### `useChain(id)`

One chain by its ID, or `undefined` if it isn't loaded on the current network.

### `useChainLookup()`

Returns a function that finds a chain by ID. Use it when one component needs several chains.

```tsx
import { useChainLookup } from '@viakit/react'

export function ChainNames({ ids }: { ids: number[] }) {
  const chainOf = useChainLookup()
  return <span>{ids.map((id) => chainOf(id)?.name ?? id).join(', ')}</span>
}
```

### `useNetwork()`

| Field                 | Type                     | What it is                                                   |
| --------------------- | ------------------------ | ------------------------------------------------------------ |
| `network`             | `'mainnet' \| 'testnet'` | The current network                                          |
| `setNetwork(network)` | `Promise<void>`          | Switches. Rejects with `BUSY` while a transfer is being sent |

### `useRoutes()`

Every route of every bridge, whatever is picked in the form. Each is `{ bridge, from, to, kind }`, where `from` and `to` are tokens.

```tsx
import { useRoutes } from '@viakit/react'

export function RouteList() {
  const routes = useRoutes()
  return (
    <ul>
      {routes.map((route, i) => (
        <li key={i}>
          {route.from.symbol} on {route.from.chain.name} → {route.to.symbol} on {route.to.chain.name}
        </li>
      ))}
    </ul>
  )
}
```

---

## Bridge

### `useBridge()`

The bridge form: what is picked, the quotes, what is in the way, and every action. There is one form per core, so every component that calls `useBridge()` sees the same one.

**State:**

| Field            | Type                             | What it is                                                                                                |
| ---------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `selection`      | `Selection`                      | `from`, `to` (each `{ chain, token? }`), `amount`, `sender`, `recipient`                                  |
| `options`        | `{ from: Token[], to: Token[] }` | What can be picked on each side                                                                           |
| `quotes`         | `Quote[]`                        | All quotes, best first                                                                                    |
| `quote`          | `Quote?`                         | The one that will be used                                                                                 |
| `quoting`        | `boolean`                        | New quotes are loading                                                                                    |
| `blockers`       | `Blocker[]`                      | What is in the way. Empty means it can be sent. See [Blockers](/docs/viakit/errors-and-blockers#blockers) |
| `submitting`     | `boolean`                        | A submit is in progress                                                                                   |
| `priceChanged`   | `{ before, after }?`             | Set when the price moved at submit, until the user answers                                                |
| `senders`        | `SessionState[]`                 | Connected wallets that can send                                                                           |
| `recipients`     | `SessionState[]`                 | Connected wallets that can receive                                                                        |
| `recipientTyped` | `boolean`                        | The user chose the recipient, so it isn't the default one                                                 |
| `sourceFamily`   | `Family?`                        | The chain family that sends                                                                               |
| `routes`         | `Route[]`                        | The routes behind the current selection                                                                   |

**Actions:**

| Action                             | What it does                                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `set({ from, to, amount })`        | Changes any of the three. A side takes a `Token`, or a `Chain` to pick the token later. `amount` is text: `'100.5'` |
| `setDefaults({ from, to, asset })` | Fills the form by chain ID and asset name, such as `'USDC'`                                                         |
| `pick(side, token, wallet?)`       | Picks a token for `'from'` or `'to'`, and optionally the wallet to use                                              |
| `max()`                            | Sets the amount to the sender's whole balance                                                                       |
| `swap()`                           | Turns the form around                                                                                               |
| `reset()`                          | Empties the form                                                                                                    |
| `setRecipient(address)`            | Sends to another address                                                                                            |
| `resetRecipient()`                 | Back to the user's own wallet                                                                                       |
| `setSourceWallet(wallet)`          | Sends from this wallet, and gives it the star                                                                       |
| `pickQuote(id)`                    | Chooses another quote                                                                                               |
| `submit()`                         | Starts the transfer, and resolves to its `TransferRecord`                                                           |
| `acceptPriceChange()`              | Accepts the new price and submits                                                                                   |
| `cancelPriceChange()`              | Declines it                                                                                                         |

**Re-renders** on any change to the form. To follow one field, use `useStore(core.bridge, select)`.

A quote has:

- `amountIn`, `amountOut` — what is sent and what arrives
- `start`, `end` — the two tokens
- `costs` — each `{ token, label, amount?, paidFrom, estimate? }`. `paidFrom` is `'amount'` when it is taken out of the transfer, `'wallet'` when it is paid on top
- `etaSec` — the expected delivery time
- `expiresAt` — when it is replaced, in milliseconds since 1970
- `bridge`, `variant` — who made it, and whether it is the `'cheapest'` or `'fastest'`

```tsx
import { Amount, useBridge } from '@viakit/react'

export function Fees() {
  const { quote } = useBridge()
  if (!quote) return null
  return (
    <ul>
      {quote.costs.map((cost, i) => (
        <li key={i}>
          {cost.label}: {cost.amount ? <Amount amount={cost.amount} symbol={cost.token.symbol} /> : 'set by your wallet'}
        </li>
      ))}
    </ul>
  )
}
```

:::caution What `submit()` tells you
It rejects when the transfer can't start, for example with `PRICE_CHANGED`. Once it resolves, the wallet is asked to sign, and whatever happens next is on the transfer itself. Follow it with `useTransfer` or the `transfer:failed` event.
:::

### `useBridgeUrl(enabled?)`

Keeps the page address and the form in step. A link fills the form, and changes to the form update the address. Call it once, on the page with the form. The widgets do this with their `url` prop.

```tsx
import { BridgeButton, TokenButton, useBridgeUrl } from '@viakit/react'

export function BridgePage() {
  useBridgeUrl()
  return (
    <>
      <TokenButton side="from" />
      <TokenButton side="to" />
      <BridgeButton />
    </>
  )
}
```

The address looks like `?from=43113&token=0x…&to=7770&toToken=0x…&amount=5`. Your own parameters and the hash are left alone.

---

## Transfers

### `useTransfers()`

| Field                   | Type               | What it is                                                                                    |
| ----------------------- | ------------------ | --------------------------------------------------------------------------------------------- |
| `transfers`             | `TransferRecord[]` | All saved transfers of the current network, newest first                                      |
| `retry(id, { force }?)` | `Promise<void>`    | Continues a failed transfer. `force` is for `MAYBE_SENT`, after the user checked their wallet |
| `remove(id)`            | `void`             | Removes it from the history                                                                   |
| `dismiss(id)`           | `void`             | Hides it from the tray and keeps it in the history                                            |
| `actions(id)`           | `Action[]`         | What the user can do about it, if the bridge offers anything                                  |

### `useTransfer(id)`

One transfer by ID, or `undefined`. **Re-renders** when that transfer changes.

```tsx
import { useTransfer } from '@viakit/react'

export function Status({ id }: { id: string }) {
  const transfer = useTransfer(id)
  return <span>{transfer?.status ?? 'Unknown transfer'}</span>
}
```

### `useTransferDisplay(id, now?)`

Everything a status screen shows, worked out from the transfer and the time.

| Field                | What it is                                                                       |
| -------------------- | -------------------------------------------------------------------------------- |
| `status`             | The same as the transfer's                                                       |
| `legs`               | The send, then one leg per hop, each with `state`, `progress` (0 to 1) and links |
| `ring`               | `{ mode, left, total }`, in seconds, for a countdown                             |
| `live`               | The countdown should keep running                                                |
| `busy`               | The wallet step being worked on                                                  |
| `sourceTx`, `destTx` | `{ hash, url }` of the two transactions                                          |
| `scan`               | The bridge's own page for this transfer                                          |
| `delivered`          | When it arrived, and how long it took                                            |
| `error`              | What went wrong                                                                  |
| `maybeSent`          | It may already have gone out, so a retry needs `force`                           |

It doesn't tick by itself. Pass a changing `now` for a live countdown:

```tsx
import { useEffect, useState } from 'react'
import { useTransferDisplay } from '@viakit/react'

export function Countdown({ id }: { id: string }) {
  const [now, setNow] = useState(() => Date.now())
  const display = useTransferDisplay(id, now)
  const live = display?.live ?? false

  useEffect(() => {
    if (!live) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [live])

  return <span>{display?.ring ? `${display.ring.left} seconds left` : display?.status}</span>
}
```

---

## UI

### `useWalletDrawer()`

Opens the shared wallet drawer from anywhere.

| Field                            | What it is                                                                                                     |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `open(tab?, { connect }?)`       | Opens it on `'assets'` (default) or `'transactions'`. Pass a family as `connect` to go straight to its wallets |
| `close()`                        | Closes it                                                                                                      |
| `setTab(tab)`                    | Changes the tab                                                                                                |
| `isOpen`, `tab`, `connectFamily` | Where it is now                                                                                                |

```tsx
import { useWalletDrawer } from '@viakit/react'

export function HistoryLink() {
  const drawer = useWalletDrawer()
  return <button onClick={() => drawer.open('transactions')}>History</button>
}
```

### `useTransferView()`

Opens the shared transfer status window.

- `open(id)` — shows this transfer
- `close()` — closes the window
- `openId` — the transfer it shows, or `null`

### `useToast()`

Returns a function that shows a notification. Nothing appears unless a `<Toaster />` is mounted.

**Options:**

- `text` — the message. Required
- `title` — a bold lead-in
- `tone` — `'info'` (default), `'success'`, `'warning'` or `'error'`
- `duration` — how long it stays, in milliseconds

```tsx
import { useToast } from '@viakit/react'

export function CopyDone() {
  const toast = useToast()
  return <button onClick={() => toast({ tone: 'success', title: 'Copied.', text: 'The address is on your clipboard.' })}>Copy</button>
}
```

### `useAppearance(setting)`

Reads and sets one part of the look: `'theme'`, `'corners'` or `'density'`. Returns `{ value, set, choices }`. `set` saves the user's choice, and only accepts one of `choices`.

```tsx
import { useAppearance } from '@viakit/react'

export function DensityToggle() {
  const { value, set } = useAppearance('density')
  return <button onClick={() => set(value === 'compact' ? 'default' : 'compact')}>{value}</button>
}
```

---

## Related

- [Core API](/docs/viakit/core-api) — the stores and actions behind these hooks
- [Components](/docs/viakit/components) — ready-made UI on top of them
