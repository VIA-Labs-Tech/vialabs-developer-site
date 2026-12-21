---
sidebar_position: 2
sidebar_label: Cardano
title: Cardano in viakit
description: Set up Cardano in a viakit app — Blockfrost, supported wallets, and reading, signing and sending with Lucid.
---

# Cardano in viakit

`@viakit/chain-cardano` connects CIP-30 wallets on **mainnet** and **Preprod**. It needs a [Blockfrost](#blockfrost) API to send and confirm transactions.

This page covers Cardano wallets in your front end. For the on-chain side, see [Building on Cardano](/docs/examples/cardano/overview).

---

## Set Up

```bash
npm install @viakit/chain-cardano
npm install -D @viakit/vite
```

Add the [Vite plugin](/docs/viakit/chains-and-wallets#the-vite-plugin) to `vite.config.ts`, then add `cardano()` to your core. This one bridges between Cardano and Midnight:

```ts
import { createCore } from '@viakit/core'
import { cardano } from '@viakit/chain-cardano'
import { midnight } from '@viakit/chain-midnight'
import { vialabs } from '@viakit/bridge-vialabs'
import { viaCardano } from '@viakit/bridge-vialabs/cardano'
import { viaMidnight } from '@viakit/bridge-vialabs/midnight'

export const core = createCore({
  network: 'mainnet',
  chains: [
    cardano({
      blockfrost: {
        mainnet: { url: '/blockfrost-mainnet' },
        testnet: { projectId: import.meta.env.VITE_BLOCKFROST_PREPROD },
      },
    }),
    midnight(),
  ],
  bridges: [vialabs({ chains: [viaCardano(), viaMidnight()] })],
})
```

---

## Options

| Option             | Type     | Default | What it does                                                                                                                          |
| ------------------ | -------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `blockfrost`       | `object` | None    | One entry per network, `mainnet` and `testnet`. Each is `{ url }` or `{ projectId }`. Needed to bridge. See [Blockfrost](#blockfrost) |
| `connectTimeoutMs` | `number` | `30000` | How long to wait for the wallet                                                                                                       |
| `walletconnect`    |          | None    | `wcCardano(wc)`, for [phone wallets](/docs/viakit/chains-and-wallets#phone-wallets)                                                   |

---

## Blockfrost

Building, sending and confirming a Cardano transaction goes through a [Blockfrost](https://blockfrost.io/) API. Set one per network, in one of two ways:

- `url` — your own proxy that adds the key on the server. **Use this in production**
- `projectId` — the key itself. Simple for local testing

:::danger A key in the browser is public
Anything in a `VITE_` variable ends up in your JavaScript bundle. Keep production keys on a server, behind a `url`. See [Going Live](/docs/viakit/going-live#keys).
:::

If you use `viaCardano()` on mainnet without Blockfrost, `createCore` throws `CONFIG_INVALID` and says what is missing.

---

## Wallets

Eternl, NuFi, Yoroi, Typhon, VESPR, 1AM, Nami and Gero, plus any other CIP-30 wallet in the page. Lace is not supported.

Testnet means **Preprod**. A wallet on another network is told which one to choose. The built-in tokens are on mainnet only, so on Preprod you can bridge only [your own token](/docs/viakit/bridges-and-tokens#add-your-own-token).

---

## Read, Sign and Send

`cardano.client('mainnet')` and `cardano.client('preprod')` read the chain through your Blockfrost, with no wallet. The client and the connected wallet both go straight into [Lucid](https://github.com/Anastasia-Labs/lucid-evolution):

```ts
import { Lucid } from '@lucid-evolution/lucid'
import { core } from './core'

export async function sendAda(to: string, lovelace: bigint) {
  const { cardano } = core.families
  if (!cardano.wallet) throw new Error('Connect a wallet first')

  const lucid = await Lucid(cardano.client('preprod'), 'Preprod')
  lucid.selectWallet.fromAPI(cardano.wallet.api)

  const tx = await lucid.newTx().pay.ToAddress(to, { lovelace }).complete()
  const signed = await tx.sign.withWallet().complete()
  return signed.submit()
}
```

`api` is the wallet's own object, and some wallets leave functions out. Check before you call one that you can do without, for example `if (api.signData)`. Phone wallets have no `api.experimental`.

:::caution Two Lucid functions hide errors

- `awaitTx` never fails. It keeps waiting while Blockfrost is down or refuses your key. Call `getTransactionStatus(txHash)` instead, which tells you `confirmed` or `not_found`, and fails when Blockfrost does.
- `getUtxosByOutRef` returns an empty list when Blockfrost answers with an error. An empty list doesn't prove the output was spent.

:::

---

## Next Steps

- [Midnight](/docs/viakit/chains/midnight) — the other side of the bridge above
- [Phone Wallets](/docs/viakit/chains-and-wallets#phone-wallets) — connect VESPR by QR code
- [Use as a Wallet Kit](/docs/viakit/wallet-kit) — connect a wallet and handle errors, without bridging
