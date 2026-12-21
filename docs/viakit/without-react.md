---
sidebar_position: 7
sidebar_label: Without React
title: viakit Without React
description: Use the viakit core on its own, with any framework or none, to connect wallets and send cross-chain transfers.
---

# viakit Without React

`@viakit/core` has **no UI and no framework in it**. Everything the React widgets do goes through the same stores and actions you can call yourself, from Vue, Svelte, plain TypeScript or anything else.

---

## Install

```bash
npm install @viakit/core @viakit/chain-evm @viakit/bridge-vialabs
```

Create `src/core.ts` exactly as in the [Quickstart](/docs/viakit/quickstart#step-2-create-the-core).

---

## Stores

Every part of the core is a store with three functions:

| Function | What it does |
|---|---|
| `get()` | The value now |
| `subscribe(fn)` | Calls `fn` now and on every change. Returns a function that stops it |
| `select(pick, equals?)` | A smaller store, which only changes when the picked value does |

```ts
import { core } from './core'

// The value now
console.log(core.network.get())

// Follow one part of the state
const stop = core.bridge
  .select((state) => state.quote)
  .subscribe((quote) => console.log('Best quote:', quote?.amountOut))

// Later
stop()
```

Values are never changed in place. Treat what you get as read-only, and use the actions to change things.

---

## A Complete Transfer

### Step 1: Connect a wallet

```ts
import { core } from './core'

export async function connectFirstWallet() {
  // Wallets have been found, and saved ones are reconnected
  await core.ready

  const evm = core.wallets.get().families.find((group) => group.family.id === 'evm')
  if (evm?.preferred) return evm.preferred

  const offer = evm?.available[0]
  if (!offer) throw new Error('No EVM wallet in this browser')
  return core.wallets.connect(offer.wallet)
}
```

### Step 2: Fill in the form

Tokens come from the core's own list. Find the two you want and set them with an amount:

```ts
import { core } from './core'

function usdcOn(chainId: number) {
  const token = core.chains.get().tokens.find((t) => t.chain.id === chainId && t.asset === 'USDC')
  if (!token) throw new Error(`No USDC on chain ${chainId}`)
  return token
}

export function fillForm(amount: string) {
  core.bridge.set({ from: usdcOn(43113), to: usdcOn(7770), amount })
}
```

The sender and recipient are filled in from the connected wallet. Use `core.bridge.setRecipient(address)` to send somewhere else.

### Step 3: Wait until it can be sent

`blockers` says what is still in the way. While quotes are loading that is `quoting`. When the list is empty, you can submit:

```ts
import { core } from './core'

export function whenReady(): Promise<void> {
  return new Promise((resolve, reject) => {
    const stop = core.bridge.subscribe(({ blockers }) => {
      const [first] = blockers
      if (first?.code === 'quoting') return
      // subscribe() calls back at once, before `stop` exists
      queueMicrotask(() => stop())
      if (first) reject(new Error(first.code))
      else resolve()
    })
  })
}
```

### Step 4: Submit and follow it

```ts
import { isCoreError } from '@viakit/core'
import { core } from './core'

export async function send() {
  try {
    const transfer = await core.bridge.submit()
    console.log('Started', transfer.id)
  } catch (error) {
    if (isCoreError(error) && error.code === 'PRICE_CHANGED') {
      // Show both prices, then call acceptPriceChange() or cancelPriceChange()
      console.log(core.bridge.get().priceChanged)
      return
    }
    throw error
  }
}

core.on('transfer:updated', (transfer) => console.log(transfer.status))
core.on('transfer:delivered', (transfer) => console.log('Arrived', transfer.id))
core.on('transfer:failed', (transfer) => console.log('Failed:', transfer.error?.message))
```

:::caution `submit()` resolves when the transfer starts
Signing happens after that. If the user declines in their wallet, or the transaction fails, you hear it through `transfer:failed`, not as a rejected `submit()`.
:::

---

## Show a Transfer's Progress

`core.transfers.display(record)` turns a transfer into everything a status screen needs: the legs, the time left, the links and the error.

```ts
import { core } from './core'

export function describe(id: string) {
  const record = core.transfers.find(id)
  if (!record) return undefined

  const display = core.transfers.display(record)
  return {
    status: display.status,
    secondsLeft: display.ring?.left,
    explorer: display.sourceTx?.url,
    tracking: display.scan?.url,
    error: display.error?.message,
  }
}
```

It is a snapshot. Call it again on a timer to keep a countdown moving.

---

## Links

A form can be saved as a link, and opened from one:

```ts
import { linkFromQuery, linkToQuery } from '@viakit/core'
import { core } from './core'

// ?from=43113&token=0x…&to=7770&toToken=0x…&amount=5
export const currentLink = () => linkToQuery(core.bridge.link(), location.search)

export const openFromAddress = () => core.bridge.open(linkFromQuery(location.search))
```

A link to a chain on the other network switches the app to that network first. It never contains a sender or a recipient.

---

## Outside a Browser

By default the core only starts by itself in a browser. On a server it can be created safely, but it won't look for wallets, read balances or follow transfers. Create it in code that runs in the browser when you render on a server.

---

## Next Steps

- [Core API](/docs/viakit/core-api) — every store, action and event
- [Errors & Blockers](/docs/viakit/errors-and-blockers) — what can go wrong and what to say
