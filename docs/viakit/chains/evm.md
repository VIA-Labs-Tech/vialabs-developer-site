---
sidebar_position: 1
sidebar_label: EVM
title: EVM Chains in viakit
description: Load EVM chains in a viakit app, use your own RPCs, add a chain viakit doesn't know, and see every built-in chain ID.
---

# EVM Chains in viakit

`@viakit/chain-evm` connects browser and phone wallets on **62 built-in EVM chains**, and on any other EVM chain you describe.

This page covers EVM wallets in your front end. To write the contracts, start with [Hello World](/docs/examples/hello-world).

---

## Set Up

```bash
npm install @viakit/chain-evm
```

`evm()` loads every chain viakit knows. In most apps you will want to narrow that down, and use your own RPC:

```ts
import { createCore } from '@viakit/core'
import { evm } from '@viakit/chain-evm'
import { vialabs } from '@viakit/bridge-vialabs'
import { viaEvm } from '@viakit/bridge-vialabs/evm'

export const core = createCore({
  chains: [
    evm({
      chains: [43114, 7776, 43113, 7770],
      rpc: { 43114: 'https://your-avalanche-rpc.example' },
    }),
  ],
  bridges: [vialabs({ chains: [viaEvm()] })],
})
```

:::tip
Public RPCs are shared and rate limited. Set your own for every chain you rely on before you [go live](/docs/viakit/going-live).
:::

---

## Options

| Option          | Type                     | Default             | What it does                                                                       |
| --------------- | ------------------------ | ------------------- | ---------------------------------------------------------------------------------- |
| `chains`        | `number[]`               | All built-in chains | Only load these, for both networks. The IDs are [below](#built-in-chains)          |
| `custom`        | `Chain[]`                | None                | Chains viakit doesn't ship, see [Add a Chain](#add-a-chain)                        |
| `rpc`           | `Record<number, string>` | Public RPCs         | Your own RPC per chain ID. It is tried first, and the public ones stay as fallback |
| `walletconnect` |                          | None                | `wcEvm(wc)`, for [phone wallets](/docs/viakit/chains-and-wallets#phone-wallets)    |

---

## Wallets

Any wallet that announces itself to the page (EIP-6963) shows up with its own name and icon. MetaMask, Rabby, Phantom, Trust Wallet and Talisman are also suggested for install when they are missing.

When bridging, the user never has to switch chains by hand. viakit asks the wallet to switch right before a step that needs it.

---

## Read, Sign and Send

`evm.client(chainId)` is viem's public client, and `evm.walletClient(chainId)` is viem's wallet client for the connected wallet:

```ts
import { core } from './core'

export async function blockNumber() {
  return core.families.evm.client(43113).getBlockNumber()
}
```

[Use as a Wallet Kit](/docs/viakit/wallet-kit) is a step-by-step guide on EVM: read a contract, connect, sign a message and send a transaction.

---

## Add a Chain

Describe it with [viem](https://viem.sh/)'s `defineChain` and pass it as `custom`. Set `testnet: true` for a testnet. Without it the chain counts as a mainnet.

```ts
import { defineChain } from 'viem'
import { evm } from '@viakit/chain-evm'

const myChain = defineChain({
  id: 123456,
  name: 'My Chain',
  testnet: true,
  nativeCurrency: { name: 'My Coin', symbol: 'MYC', decimals: 18 },
  rpcUrls: { default: { http: ['https://rpc.my-chain.example'] } },
  blockExplorers: { default: { name: 'Explorer', url: 'https://explorer.my-chain.example' } },
})

export const chains = [evm({ custom: [myChain] })]
```

---

## Built-in Chains

These load without describing them. A chain being here doesn't mean a token can be bridged to it: that depends on your [bridges and tokens](/docs/viakit/bridges-and-tokens).

:::note
**Pharos** has no public RPC in viakit. To use it, set your own: `rpc: { 1672: 'https://…' }`.
:::

<details>
<summary>Mainnet (47 chains)</summary>

| Chain      | Chain ID | Coin    |
| ---------- | -------- | ------- |
| Ethereum   | `1`      | ETH     |
| Base       | `8453`   | ETH     |
| Arbitrum   | `42161`  | ETH     |
| Optimism   | `10`     | ETH     |
| Avalanche  | `43114`  | AVAX    |
| BSC        | `56`     | BNB     |
| Polygon    | `137`    | POL     |
| HyperEVM   | `999`    | HYPE    |
| opBNB      | `204`    | BNB     |
| PandaSea   | `7776`   | PANDA   |
| PulseChain | `369`    | PLS     |
| Monad      | `143`    | MON     |
| Sonic      | `146`    | S       |
| Cronos     | `25`     | CRO     |
| Arc        | `5042`   | USDC    |
| Robinhood  | `4663`   | ETH     |
| Ink        | `57073`  | ETH     |
| Linea      | `59144`  | ETH     |
| Pharos     | `1672`   | PROS    |
| Plasma     | `9745`   | XPL     |
| Plume      | `98866`  | PLUME   |
| Sei        | `1329`   | SEI     |
| Unichain   | `130`    | ETH     |
| Worldchain | `480`    | ETH     |
| X Layer    | `196`    | OKB     |
| Berachain  | `80094`  | BERA    |
| Katana     | `747474` | ETH     |
| Tempo      | `4217`   | pathUSD |
| Rootstock  | `30`     | RBTC    |
| Mantle     | `5000`   | MNT     |
| Gnosis     | `100`    | XDAI    |
| Stable     | `988`    | USDT0   |
| BOB        | `60808`  | ETH     |
| Blast      | `81457`  | ETH     |
| MegaETH    | `4326`   | ETH     |
| Celo       | `42220`  | CELO    |
| Citrea     | `4114`   | cBTC    |
| Flare      | `14`     | FLR     |
| Morph      | `2818`   | ETH     |
| Flow EVM   | `747`    | FLOW    |
| ZKsync Era | `324`    | ETH     |
| Scroll     | `534352` | ETH     |
| Ronin      | `2020`   | RON     |
| Soneium    | `1868`   | ETH     |
| Kaia       | `8217`   | KAIA    |
| Etherlink  | `42793`  | XTZ     |
| Upside     | `61873`  | ETH     |

</details>

<details>
<summary>Testnet (15 chains)</summary>

| Chain              | Chain ID   | Coin  |
| ------------------ | ---------- | ----- |
| Ethereum Sepolia   | `11155111` | ETH   |
| Base Sepolia       | `84532`    | ETH   |
| Arbitrum Sepolia   | `421614`   | ETH   |
| OP Sepolia         | `11155420` | ETH   |
| Avalanche Fuji     | `43113`    | AVAX  |
| BSC Testnet        | `97`       | BNB   |
| Polygon Amoy       | `80002`    | POL   |
| Hyper EVM Testnet  | `998`      | HYPE  |
| opBNB Testnet      | `5611`     | BNB   |
| PandaSea Testnet   | `7770`     | PANDA |
| PulseChain Testnet | `943`      | PLS   |
| Robinhood Testnet  | `46630`    | ETH   |
| Upside Testnet     | `61872`    | ETH   |
| Arc Testnet        | `5042002`  | USDC  |
| LitVM LiteForge    | `4441`     | zkLTC |

</details>

---

## Next Steps

- [Phone Wallets](/docs/viakit/chains-and-wallets#phone-wallets) — connect MetaMask and others by QR code
- [Bridges & Tokens](/docs/viakit/bridges-and-tokens) — choose what can be bridged
- [Use as a Wallet Kit](/docs/viakit/wallet-kit) — read chains, sign and send yourself
