---
sidebar_position: 15
sidebar_label: Use as a Wallet Kit
title: Use viakit as a Wallet Kit
description: Read EVM, Cardano, Midnight and Stellar without a wallet, then connect wallets, sign and send — no bridge needed.
---

# Use viakit as a Wallet Kit

You don't need a bridge to use viakit. Leave `bridges` out, and every chain family gives you two things: **a client to read the chain**, with no wallet, and **the connected wallet**, to sign and send.

```tsx
const { evm, cardano, midnight, stellar } = useFamilies()

evm.client(43113) // read Avalanche Fuji, no wallet needed
evm.wallet // the connected wallet, or undefined
```

You get each chain's usual library, such as viem on EVM, so there is no new API to learn.

---

## Step 1: Create the Core

```bash
npm install @viakit/core @viakit/react @viakit/chain-evm viem
```

Create `src/core.ts`:

```ts
import { createCore } from '@viakit/core'
import { evm } from '@viakit/chain-evm'

export const core = createCore({
  network: 'testnet',
  storageKey: 'my-app',
  chains: [evm({ chains: [43113, 84532] })],
})
```

Add `cardano()`, `midnight()` or `stellar()` to `chains` for more families. Their setup is on their own pages: [Cardano](/docs/viakit/chains/cardano), [Midnight](/docs/viakit/chains/midnight) and [Stellar](/docs/viakit/chains/stellar). For EVM alone, `vite.config.ts` is the same as in the [Quickstart](/docs/viakit/quickstart#step-3-set-up-vite).

---

## Step 2: Read a Chain

`client()` needs no wallet. It uses the RPCs and keys you gave the family in `createCore`. Create `src/Supply.tsx`:

```tsx
import { useState } from 'react'
import { erc20Abi, formatUnits } from 'viem'
import { useFamilies } from '@viakit/react'

const USDC = '0x5425890298aed601595a70AB815c96711a31Bc65'

export function Supply() {
  const { evm } = useFamilies()
  const [supply, setSupply] = useState<bigint>()

  const read = async () => {
    const fuji = evm.client(43113)
    setSupply(await fuji.readContract({ address: USDC, abi: erc20Abi, functionName: 'totalSupply' }))
  }

  return <button onClick={() => read().catch(console.error)}>{supply === undefined ? 'Read USDC supply' : `${formatUnits(supply, 6)} USDC`}</button>
}
```

There is one client per chain, so call `client()` once for each chain you need:

```ts
const fuji = evm.client(43113)
const base = evm.client(84532)
```

Each family names its chains the way they name themselves:

| Family   | Call                                          | What you get                                                                   |
| -------- | --------------------------------------------- | ------------------------------------------------------------------------------ |
| EVM      | `evm.client(43113)` — any chain ID you loaded | [viem](https://viem.sh/) public client                                         |
| Cardano  | `cardano.client('preprod')` or `'mainnet'`    | Lucid's Blockfrost client. Needs a Blockfrost key or URL                       |
| Midnight | `midnight.client('preview')` or `'mainnet'`   | Midnight.js indexer client. Mainnet needs a Blockfrost key or your own indexer |
| Stellar  | `stellar.client('testnet')` or `'mainnet'`    | Stellar SDK RPC client                                                         |

A client doesn't depend on the app's `network`. You can read mainnet in an app that runs on testnet.

---

## Step 3: Connect a Wallet

```tsx
import { ConnectButton, CoreProvider } from '@viakit/react'
import '@viakit/react/styles.css'
import { core } from './core'
import { SignIn } from './SignIn'
import { Supply } from './Supply'

export default function App() {
  return (
    <CoreProvider core={core}>
      <Supply />
      <ConnectButton />
      <SignIn />
    </CoreProvider>
  )
}
```

`ConnectButton` opens the wallet drawer, with every wallet of the families you loaded. You create `SignIn` in the next step. For a button in your own style, see [Your Own Connect Button](/docs/viakit/recipes#your-own-connect-button).

:::note
The drawer also has a **Transactions** tab, which lists bridge transfers. It stays empty in an app without a bridge.
:::

---

## Step 4: Sign a Message

`evm.walletClient(chainId)` is viem's wallet client for the connected wallet. It is `undefined` until one is connected. Create `src/SignIn.tsx`:

```tsx
import { useFamilies } from '@viakit/react'

export function SignIn() {
  const { evm } = useFamilies()
  const client = evm.walletClient(43113)
  if (!client) return null

  const signIn = async () => {
    const signature = await client.signMessage({ message: 'Sign in to My App' })
    console.log(client.account.address, signature)
  }

  return <button onClick={() => signIn().catch(console.error)}>Sign in</button>
}
```

The component renders again when the user connects, disconnects or changes account.

:::caution Check it on your server
A signature only proves something once your **server** has checked it. For a real login, have the server create a one-time message, and verify the signature and the address there.
:::

---

## Step 5: Send a Transaction

A wallet is on one chain at a time, so move it first. `switchTo` also adds the chain when the wallet doesn't have it.

```ts
import { parseEther, type Address } from 'viem'
import { core } from './core'

export async function sendAvax(to: Address) {
  const { evm } = core.families
  await evm.wallet?.switchTo(43113)
  const hash = await evm.walletClient(43113)?.sendTransaction({ to, value: parseEther('0.01') })
  if (!hash) throw new Error('Connect a wallet first')
  return evm.client(43113).waitForTransactionReceipt({ hash })
}
```

`core.families` is the same thing outside a component.

These transactions are yours to follow. They are not in `core.transfers`. After one, call `core.balances.refresh()` to update the balances viakit shows.

---

## The Connected Wallet

`wallet` is the one the user starred, and `wallets` lists every connected wallet of the family. Each has the fields of a [`SessionState`](/docs/viakit/hooks#usewallets), such as `address` and `network`, plus the wallet's own API:

| Family   | Field               | What it is                                                                             |
| -------- | ------------------- | -------------------------------------------------------------------------------------- |
| EVM      | `provider`          | The EIP-1193 provider, for any EVM library                                             |
| EVM      | `switchTo(chainId)` | Moves the wallet to a chain you loaded                                                 |
| Cardano  | `api`               | The CIP-30 API: `signTx`, `signData`, `getUtxos`…                                      |
| Midnight | `api`               | The DApp connector API: `balanceUnsealedTransaction`, `signData`, `submitTransaction`… |
| Stellar  | `api`               | `signTransaction`, `signMessage` and `signAuthEntry`                                   |

On Cardano, Midnight and Stellar the user changes network in the wallet itself. Check `wallet.network.ok`.

---

## Other Chain Families

Each family's page has a working example:

- [Cardano](/docs/viakit/chains/cardano#read-sign-and-send) — send ADA with Lucid
- [Midnight](/docs/viakit/chains/midnight#read-sign-and-send) — read a contract, and submit a transaction
- [Stellar](/docs/viakit/chains/stellar#read-sign-and-send) — send XLM with the Stellar SDK

---

## Errors

| Where it fails                               | What you get                                                                                           |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `client(…)` and `walletClient(…)` themselves | `CHAIN_NOT_LOADED` for a chain you didn't load, `CONFIG_INVALID` when a key is missing                 |
| A call on a client                           | The library's own error: viem's, Lucid's, Midnight.js's or the Stellar SDK's                           |
| `wallet.switchTo`                            | A viakit error with a [code](/docs/viakit/errors-and-blockers). `USER_REJECTED` when the user declines |
| A call on `wallet.provider` or `wallet.api`  | The wallet's own error, as it is                                                                       |

On EVM, find out what went wrong the way viem does it. For example, whether the user declined:

```ts
import { BaseError, UserRejectedRequestError } from 'viem'

export const declined = (e: unknown) => e instanceof BaseError && !!e.walk((x) => x instanceof UserRejectedRequestError)
```

A family you didn't pass to `createCore` isn't in `useFamilies()` at all.

---

## Add Bridging Later

Pass a bridge to the same `createCore`, and add a `BridgeWidget`. Connected wallets stay connected. See [Bridges & Tokens](/docs/viakit/bridges-and-tokens).

---

## Next Steps

- [Chains & Wallets](/docs/viakit/chains-and-wallets) — every family's setup and options, phone wallets, hiding wallets
- [Hooks](/docs/viakit/hooks#wallets) — wallets and balances in React
- [Core API](/docs/viakit/core-api#corefamilies) — the same without React
