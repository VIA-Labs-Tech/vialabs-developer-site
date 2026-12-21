---
sidebar_position: 3
sidebar_label: Midnight
title: Midnight in viakit
description: Set up Midnight in a viakit app — the wallet, fees in DUST, your own indexer, and reading and sending with Midnight.js.
---

# Midnight in viakit

`@viakit/chain-midnight` connects Midnight wallets on **mainnet** and **Preview**. It works without any keys.

This page covers Midnight wallets in your front end. For the on-chain side, see [Building on Midnight](/docs/examples/midnight/overview).

---

## Set Up

```bash
npm install @viakit/chain-midnight
npm install -D @viakit/vite
```

Add the [Vite plugin](/docs/viakit/chains-and-wallets#the-vite-plugin) to `vite.config.ts`. It also serves the files Midnight needs to create its proofs. Then add `midnight()` to `chains`, and `viaMidnight()` to the bridge:

```ts
import { createCore } from '@viakit/core'
import { cardano } from '@viakit/chain-cardano'
import { midnight } from '@viakit/chain-midnight'
import { vialabs } from '@viakit/bridge-vialabs'
import { viaCardano } from '@viakit/bridge-vialabs/cardano'
import { viaMidnight } from '@viakit/bridge-vialabs/midnight'

export const core = createCore({
  network: 'mainnet',
  chains: [midnight(), cardano({ blockfrost: { mainnet: { url: '/blockfrost-mainnet' } } })],
  bridges: [vialabs({ chains: [viaMidnight(), viaCardano()] })],
})
```

A bridge needs a chain on the other side. Here that is [Cardano](/docs/viakit/chains/cardano), which is what needs the Blockfrost setting.

---

## Options

| Option             | Type     | Default | What it does                                                                                                                                              |
| ------------------ | -------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `blockfrost`       | `object` | None    | Your own mainnet indexer: `{ mainnet: { url } }` or `{ mainnet: { projectId } }`. `url` must be a full address. See [Your Own Indexer](#your-own-indexer) |
| `connectTimeoutMs` | `number` | `60000` | How long to wait for the wallet. The core itself gives up after 30 seconds                                                                                |

---

## Good to Know

- **Wallet** — 1AM. Other wallets that support the Midnight DApp connector are listed too, except Lace
- **Testnet** — Midnight Preview. It has wallets and balances, but nothing to bridge since Midnight reset it in November 2026
- **Fees** — network fees are paid in DUST, which the user's NIGHT generates over time. With no DUST the transfer is blocked, and the message says why
- **Recipient** — VIA delivers to **unshielded** addresses only
- **Confirmations** — on mainnet these are read through the connected wallet. If the user disconnects right after sending, the transfer waits until a Midnight wallet is back

---

## Your Own Indexer

To confirm mainnet transactions without depending on the user's wallet, give viakit an indexer of your own:

```ts
import { midnight } from '@viakit/chain-midnight'

export const chains = [midnight({ blockfrost: { mainnet: { url: 'https://your-indexer-proxy.example/graphql' } } })]
```

You also need one to read mainnet yourself with `midnight.client('mainnet')`. Preview's indexer is built in.

---

## Read, Sign and Send

`midnight.client('preview')` and `midnight.client('mainnet')` are the Midnight.js indexer client. Read a contract with no wallet:

```ts
import { core } from './core'

export function readContract(address: string) {
  return core.families.midnight.client('preview').queryContractState(address)
}
```

To send, build and prove the transaction with Midnight.js. The wallet then adds the fees and submits it:

```ts
import { core } from './core'

export async function submit(provenTx: string) {
  const { wallet } = core.families.midnight
  if (!wallet) throw new Error('Connect a wallet first')
  const { tx } = await wallet.api.balanceUnsealedTransaction(provenTx)
  await wallet.api.submitTransaction(tx)
}
```

:::note
The client's three stream functions, such as `contractStateObservable`, return a promise of the stream. Midnight.js loads on the first call, so `await` them before you subscribe. A stream can still fail after that, so handle `error` in your subscription.
:::

---

## Next Steps

- [Cardano](/docs/viakit/chains/cardano) — the other side of the bridge above
- [Bridges & Tokens](/docs/viakit/bridges-and-tokens) — choose what can be bridged
- [Use as a Wallet Kit](/docs/viakit/wallet-kit) — connect a wallet and handle errors, without bridging
