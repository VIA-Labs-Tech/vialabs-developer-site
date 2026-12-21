---
sidebar_position: 14
sidebar_label: Recipes
title: viakit Recipes
description: Short, complete answers to common viakit jobs — a page for one token, your own connect button, deposits to a fixed address, and reporting transfers to your backend.
---

# viakit Recipes

Short answers to **common jobs**, each one complete enough to copy. They all use the `core` from the [Quickstart](/docs/viakit/quickstart#step-2-create-the-core), and the components go inside `CoreProvider`.

| I want to                                        | Recipe                                                                |
| ------------------------------------------------ | --------------------------------------------------------------------- |
| Offer only my own token                          | [A page for one token](#a-page-for-one-token)                         |
| Use my own button to connect                     | [Your own connect button](#your-own-connect-button)                   |
| Let users top up without leaving my page         | [A "Get USDC" button](#a-get-usdc-button)                             |
| Receive deposits to my address                   | [Send to a fixed address](#send-to-a-fixed-address)                   |
| Know on my server what was sent and what arrived | [Report transfers to your backend](#report-transfers-to-your-backend) |
| Show past transfers on their own page            | [A history page](#a-history-page)                                     |
| Read chains or connect wallets, with no bridge   | [Use as a Wallet Kit](/docs/viakit/wallet-kit)                        |

---

## A Page for One Token

Turn the built-in tokens off, so your token is the only one the app knows a route for. `myToken` is the file from [Add Your Own Token](/docs/viakit/bridges-and-tokens#step-2-describe-the-token).

```ts
import { createCore } from '@viakit/core'
import { evm } from '@viakit/chain-evm'
import { vialabs } from '@viakit/bridge-vialabs'
import { viaEvm } from '@viakit/bridge-vialabs/evm'
import { myToken } from './myToken'

export const core = createCore({
  network: 'testnet',
  storageKey: 'my-token-bridge',
  chains: [evm()],
  bridges: [vialabs({ chains: [viaEvm()], builtIn: false, tokens: [myToken] })],
})
```

Then open the form with your token already picked:

```tsx
import { BridgeWidget } from '@viakit/react'

export function TokenBridge() {
  return <BridgeWidget from={84532} to={43113} token="MYT" />
}
```

Want to keep the built-in tokens elsewhere in your app? Leave `builtIn` out, and limit this one form with `tokens={['MYT']}` instead.

---

## Your Own Connect Button

Style the button yourself and keep viakit's wallet drawer behind it:

```tsx
import { shortAddress, useWalletDrawer, useWallets } from '@viakit/react'

export function AccountButton() {
  const { connected, restoring } = useWallets()
  const drawer = useWalletDrawer()
  const [first, ...others] = connected

  if (!first) {
    return (
      <button disabled={restoring} onClick={() => drawer.open()}>
        {restoring ? 'Loading…' : 'Connect'}
      </button>
    )
  }
  return (
    <button onClick={() => drawer.open()}>
      {shortAddress(first.address)}
      {others.length > 0 && ` +${others.length}`}
    </button>
  )
}
```

- `restoring` is true while wallets from the last visit are coming back. Without it, the button says "Connect" for a moment on every reload
- Several wallets can be connected at once, so show that there are more
- `Header` brings its own connect button. Leave `Header` out when you use yours

To replace the drawer as well, list the wallets yourself. The example under [`useWallets`](/docs/viakit/hooks#usewallets) does that.

---

## A "Get USDC" Button

Your app runs on PandaSea, and the user's USDC is still on Avalanche. Open a small form on your own page, with the destination already decided:

```tsx
import { useState } from 'react'
import { AmountInput, BridgeButton, FieldBalance, QuotePanel, TokenButton, useBridge, useTransferView } from '@viakit/react'
import { Button, Card } from '@viakit/react/primitives'

const AVALANCHE_FUJI = 43113
const PANDASEA_TESTNET = 7770

export function GetUsdc() {
  const [open, setOpen] = useState(false)
  const { setDefaults } = useBridge()
  const view = useTransferView()

  const start = () => {
    setDefaults({ from: AVALANCHE_FUJI, to: PANDASEA_TESTNET, asset: 'USDC' })
    setOpen(true)
  }

  if (!open) return <Button label="Get USDC" onClick={start} />
  return (
    <Card title="Get USDC on PandaSea">
      <TokenButton side="from" disabled />
      <AmountInput autoFocus />
      <FieldBalance side="from" />
      <QuotePanel />
      <BridgeButton
        onTransfer={(transfer) => {
          setOpen(false)
          view.open(transfer.id)
        }}
      />
    </Card>
  )
}
```

`disabled` fixes the source too. To let users choose where the USDC comes from, replace it with `chains={[…]}`, and list only chains that have a route to your destination. Picking any other chain clears the destination.

---

## Send to a Fixed Address

For deposits into your app, the recipient is your address and not the user's wallet. Set it yourself, and leave `RecipientInput` and `SwapChains` out of the form:

```tsx
import { useEffect } from 'react'
import { AmountInput, BridgeButton, FieldBalance, QuotePanel, shortAddress, TokenButton, useBridge, useTransferView } from '@viakit/react'
import { Card } from '@viakit/react/primitives'

const DEPOSIT_ADDRESS = '0x1111111111111111111111111111111111111111'

export function Deposit() {
  const { selection, setDefaults, setRecipient, reset } = useBridge()
  const view = useTransferView()

  // Fill the form, and empty it when the user leaves this page
  useEffect(() => {
    setDefaults({ from: 43113, to: 7770, asset: 'USDC' })
    return reset
  }, [setDefaults, reset])

  // Runs again if anything puts another recipient in
  useEffect(() => setRecipient(DEPOSIT_ADDRESS), [selection.recipient, setRecipient])

  return (
    <Card title="Deposit USDC">
      <TokenButton side="from" disabled />
      <AmountInput />
      <FieldBalance side="from" />
      <p>To {shortAddress(DEPOSIT_ADDRESS)} on PandaSea Testnet</p>
      <QuotePanel />
      <BridgeButton onTransfer={(transfer) => view.open(transfer.id)}>Deposit</BridgeButton>
    </Card>
  )
}
```

:::caution Don't skip the `reset`
There is one form per core. Without it, your deposit address would still be the recipient on your normal bridge page.
:::

The tokens simply arrive at the address. No function on it is called, so a contract doesn't notice a deposit by itself. If you need your contract to act on arrival, send a [message](/docs/examples/hello-world) instead.

---

## Report Transfers to Your Backend

Put this next to your core, in `src/reportTransfers.ts`, and import it once from `src/main.tsx`:

```ts
import { formatUnits } from '@viakit/core'
import type { TransferRecord } from '@viakit/types'
import { core } from './core'

function report(transfer: TransferRecord) {
  const { id, status, quote, selection, sourceTx } = transfer
  const { destTx } = core.transfers.display(transfer)

  fetch('/api/transfers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      id,
      status,
      sourceChain: quote.start.chain.id,
      sourceTx,
      destinationChain: quote.end.chain.id,
      destinationTx: destTx?.hash,
      symbol: quote.end.symbol,
      amount: formatUnits(quote.amountOut.value, quote.amountOut.decimals),
      recipient: selection.recipient,
    }),
  }).catch((error: unknown) => console.error('Could not report the transfer', error))
}

// Once, when it is on its way
const reported = new Set<string>()
core.on('transfer:updated', (transfer) => {
  if (transfer.status !== 'awaiting-delivery' || reported.has(transfer.id)) return
  reported.add(transfer.id)
  report(transfer)
})

// And when it has arrived
core.on('transfer:delivered', report)
```

**What's happening here:**

1. The first report goes out once the transfer is confirmed on the source chain. From then on your server knows its transaction
2. The second one adds the transaction on the destination chain, when VIA reported one
3. Amounts in a transfer are `bigint`, which `JSON.stringify` can't handle. `formatUnits` turns them into exact text

On your server:

- **Don't wait for the second report.** It is only sent while your app is open. If the user closes the tab, it comes on their next visit, or never. Use the first report to look for the arrival yourself
- **Expect repeats.** A reload or a second tab can report the same transfer again. Use `sourceChain` and `sourceTx` together as the key
- **Check it on chain before you act on it.** This request comes from a browser, and anyone can send one. Read the transaction from an RPC, and compare the token, the amount and the recipient

---

## A History Page

The transfers of the connected wallets, with filters. A click opens the status window:

```tsx
import { TransferHistory, useTransferView } from '@viakit/react'

export function HistoryPage() {
  const view = useTransferView()
  return <TransferHistory onTransferClick={(transfer) => view.open(transfer.id)} />
}
```

The history is kept in the user's browser. It doesn't follow them to another device, and it is empty while no wallet is connected.

---

## Next Steps

- [UI & Theming](/docs/viakit/ui-and-theming) — more on building your own layout
- [Hooks](/docs/viakit/hooks) and [Components](/docs/viakit/components) — everything used on this page
- [Going Live](/docs/viakit/going-live) — what to change before production
