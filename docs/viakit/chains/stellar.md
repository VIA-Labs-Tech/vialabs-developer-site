---
sidebar_position: 4
sidebar_label: Stellar
title: Stellar in viakit
description: Connect Freighter, show balances, and sign and send on Stellar in a viakit app.
---

# Stellar in viakit

`@viakit/chain-stellar` connects [Freighter](https://www.freighter.app/) and shows balances on **mainnet** and **testnet**. It needs no keys.

This page covers Stellar wallets in your front end.

:::info Coming soon
Bridging on Stellar is coming soon to viakit. VIA's contracts are already live there: see [VIA on Stellar](/docs/examples/stellar/overview).
:::

---

## Set Up

```bash
npm install @viakit/chain-stellar
```

Add `stellar()` to `chains` in `createCore`.

---

## Options

| Option             | Type                     | Default     | What it does                                                |
| ------------------ | ------------------------ | ----------- | ----------------------------------------------------------- |
| `rpc`              | `Record<number, string>` | Public RPCs | Your own RPC: `5731147` is mainnet, `5555555555` is testnet |
| `connectTimeoutMs` | `number`                 | `30000`     | How long to wait for the wallet                             |

---

## Read, Sign and Send

`stellar.client('testnet')` and `stellar.client('mainnet')` are the Stellar SDK's RPC client:

```ts
import { Asset, BASE_FEE, Networks, Operation, TransactionBuilder } from '@stellar/stellar-sdk'
import { core } from './core'

export async function sendXlm(destination: string, amount: string) {
  const { stellar } = core.families
  if (!stellar.wallet) throw new Error('Connect a wallet first')
  const { address, api } = stellar.wallet
  const client = stellar.client('testnet')
  const networkPassphrase = Networks.TESTNET

  const tx = new TransactionBuilder(await client.getAccount(address), { fee: BASE_FEE, networkPassphrase })
    .addOperation(Operation.payment({ destination, asset: Asset.native(), amount }))
    .setTimeout(60)
    .build()
  const signed = await api.signTransaction(tx.toXDR(), { address, networkPassphrase })
  return client.sendTransaction(TransactionBuilder.fromXDR(signed, networkPassphrase))
}
```

See [Use as a Wallet Kit](/docs/viakit/wallet-kit) to connect a wallet and handle errors.
