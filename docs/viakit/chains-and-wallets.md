---
sidebar_position: 4
sidebar_label: Overview
pagination_label: Chains & Wallets
title: Chains & Wallets in viakit
description: The chain families viakit supports, and what they share — the Vite plugin, phone wallets and hiding wallets.
---

# Chains & Wallets in viakit

A chain family is a group of chains that share wallets and addresses: EVM, Cardano, Midnight or Stellar. Each chain family is **one package and one line in `createCore`**. Add the ones your users need.

These pages cover the front end: wallets, balances and signing. For the contracts on each chain, see [Build the Contracts](/docs/#build-the-contracts).

---

## The Families

Each family has its own page, with its setup, options and wallets:

| Family                                   | Package                  | Mainnet   | Testnet   | Needs                            |
| ---------------------------------------- | ------------------------ | --------- | --------- | -------------------------------- |
| [EVM](/docs/viakit/chains/evm)           | `@viakit/chain-evm`      | 47 chains | 15 chains | Nothing                          |
| [Cardano](/docs/viakit/chains/cardano)   | `@viakit/chain-cardano`  | Mainnet   | Preprod   | Blockfrost, Vite plugin          |
| [Midnight](/docs/viakit/chains/midnight) | `@viakit/chain-midnight` | Mainnet   | Preview   | Vite plugin                      |
| [Stellar](/docs/viakit/chains/stellar)   | `@viakit/chain-stellar`  | Mainnet   | Testnet   | Nothing. Bridging is coming soon |

A chain package gives you wallets and balances. To bridge on that family, also pass its VIA entry to the bridge you use, as in `vialabs({ chains: [viaEvm()] })`:

| Family   | VIA entry       | Import from                       |
| -------- | --------------- | --------------------------------- |
| EVM      | `viaEvm()`      | `@viakit/bridge-vialabs/evm`      |
| Cardano  | `viaCardano()`  | `@viakit/bridge-vialabs/cardano`  |
| Midnight | `viaMidnight()` | `@viakit/bridge-vialabs/midnight` |

---

## The Vite Plugin

Cardano and Midnight libraries need WebAssembly and a few Node.js polyfills. `@viakit/vite` sets that up, and serves the files Midnight needs to create its proofs.

```bash
npm install -D @viakit/vite
```

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viakit } from '@viakit/vite'

export default defineConfig({
  plugins: [react(), viakit()],
})
```

It looks at which chain packages you installed and adds only what they need. It also takes care of the logos in every app, so you can drop the `optimizeDeps` line from the Quickstart.

---

## Phone Wallets

Users can connect a phone by scanning a QR code, through [WalletConnect](https://walletconnect.network/).

```bash
npm install @viakit/walletconnect
```

Get a free project ID at [cloud.reown.com](https://cloud.reown.com), then create one connection and share it between the families:

```ts
import { createCore } from '@viakit/core'
import { evm } from '@viakit/chain-evm'
import { cardano } from '@viakit/chain-cardano'
import { walletconnect } from '@viakit/walletconnect'
import { wcEvm } from '@viakit/walletconnect/evm'
import { wcCardano } from '@viakit/walletconnect/cardano'

const wc = walletconnect({ projectId: import.meta.env.VITE_WC_PROJECT_ID })

export const core = createCore({
  chains: [evm({ walletconnect: wcEvm(wc) }), cardano({ walletconnect: wcCardano(wc) })],
})
```

| Family  | Phone wallets                  | Networks              |
| ------- | ------------------------------ | --------------------- |
| EVM     | MetaMask                       | Mainnet and testnet   |
| EVM     | Trust Wallet                   | Mainnet only          |
| EVM     | Any other WalletConnect wallet | Depends on the wallet |
| Cardano | VESPR                          | Testnet only for now  |

On a desktop the user scans a code. On a phone, a button opens the wallet app directly where the wallet has a link for it. `CoreProvider` already includes the dialog for this.

---

## Hide a Wallet

Pass the wallets you don't want to offer as `family/id`:

```ts
import { createCore } from '@viakit/core'
import { evm } from '@viakit/chain-evm'

export const core = createCore({
  chains: [evm()],
  exclude: ['evm/phantom', 'evm/talisman'],
})
```

---

## Next Steps

- [Bridges & Tokens](/docs/viakit/bridges-and-tokens) — choose what can be bridged
- [Use as a Wallet Kit](/docs/viakit/wallet-kit) — read chains, sign and send yourself
- [Package Options](/docs/viakit/package-options) — the options of the bridge, WalletConnect and the Vite plugin
