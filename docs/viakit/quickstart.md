---
sidebar_position: 2
sidebar_label: Quickstart
title: viakit Quickstart
description: Build a working USDC bridge with viakit and React, and send your first testnet transfer.
---

# viakit Quickstart

Build a page that bridges **USDC from Avalanche Fuji to PandaSea Testnet**. You will start with an empty Vite app and finish with a delivered transfer.

---

## Prerequisites

- [Node.js](https://nodejs.org/) 22.12 or later
- A browser wallet such as [MetaMask](https://metamask.io/) or [Rabby](https://rabby.io/)

You will get the test tokens in [Step 5](#step-5-get-test-usdc-and-gas).

---

## Overview

You will write four small files:

| File | What it holds |
|---|---|
| `src/core.ts` | The chains and bridges your app uses |
| `vite.config.ts` | One line, so the logos load in development |
| `src/App.tsx` | The provider and the bridge widget |
| `src/index.css` | The page background |

---

## Step 1: Install

Create a React app with Vite:

```bash
npm create vite@latest my-bridge -- --template react-ts
cd my-bridge
npm install
```

Add viakit:

```bash
npm install @viakit/core @viakit/react @viakit/chain-evm @viakit/bridge-vialabs
```

---

## Step 2: Create the Core

The core is the engine of your bridge. It holds the wallets, balances, quotes and transfers, and your UI reads from it.

Create `src/core.ts`:

```ts
import { createCore } from '@viakit/core'
import { evm } from '@viakit/chain-evm'
import { vialabs } from '@viakit/bridge-vialabs'
import { viaEvm } from '@viakit/bridge-vialabs/evm'

export const core = createCore({
  network: 'testnet',
  storageKey: 'my-app',
  chains: [evm()],
  bridges: [vialabs({ chains: [viaEvm()] })],
})
```

**What's happening here:**

1. `network` is the network the app opens on. Leave it out and the app reopens on the user's last choice, or testnet the first time
2. `storageKey` is the prefix for everything saved in the browser, so two apps on one origin don't mix
3. `chains` lists the chain families to load. `evm()` with no options loads every EVM chain viakit knows
4. `bridges` lists the bridges to ask for quotes. `viaEvm()` switches on VIA for EVM chains

:::tip Create it once
Keep the core in its own file, outside your components. `CoreProvider` uses it, but never creates or destroys it. Every option is listed in [Core API](/docs/viakit/core-api#createcore).
:::

---

## Step 3: Set Up Vite

viakit's logos are loaded by Vite itself, so tell Vite not to bundle them in advance.

Replace `vite.config.ts`:

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  optimizeDeps: { exclude: ['@viakit/icons'] },
})
```

---

## Step 4: Add the Provider and Widget

Replace `src/App.tsx`:

```tsx
import { BridgeWidget, CoreProvider, Header, Toaster, TransferTray } from '@viakit/react'
import '@viakit/react/styles.css'
import { core } from './core'

export default function App() {
  return (
    <CoreProvider core={core} className="app">
      <Header logoProps={{ fallbackText: 'My Bridge' }} showNetworkToggle={false} />
      <BridgeWidget from={43113} to={7770} token="USDC" />
      <TransferTray />
      <Toaster />
    </CoreProvider>
  )
}
```

Replace `src/index.css`:

```css
body {
  margin: 0;
}

.app {
  min-height: 100vh;
  background: var(--color-bg);
}
```

**What's happening here:**

1. `CoreProvider` gives every component below it your core, the theme and the wallet drawer
2. `Header` has the connect button and the theme picker
3. `BridgeWidget` is the whole bridge form. `from`, `to` and `token` are its starting values, and the user can change them
4. `TransferTray` shows unfinished transfers in the corner, and `Toaster` shows notifications

Start the app:

```bash
npm run dev
```

Open **http://localhost:5173**. You should see the bridge form with USDC on Avalanche Fuji already picked.

:::caution Keep the port
VIA's APIs accept browser calls from `http://localhost:5173` and `http://localhost:3000`. On another port, or on `127.0.0.1`, a transfer may never show as delivered. For your own domain, see [API Access](/docs/viakit/going-live#api-access).
:::

---

## Step 5: Get Test USDC and Gas

You need two things on **Avalanche Fuji**:

| Token | What for | Where |
|---|---|---|
| USDC | The amount you bridge | [faucet.circle.com](https://faucet.circle.com), pick Avalanche Fuji |
| AVAX | Gas, and any delivery fee | See [Testnet Tokens](/docs/general/testnet-tokens) |

You need nothing on PandaSea. VIA delivers the transfer there for you.

---

## Step 6: Bridge and Watch It Arrive

1. Click **Connect Wallet** and choose your wallet. Your USDC balance appears under the amount
2. Type an amount, for example `5`. A route appears with its fees and what you will receive
3. Click **Bridge 5 USDC**
4. Confirm in your wallet. The first time there are two requests: one to approve USDC, one to bridge it
5. Watch the status window. Delivery takes about 3 minutes

You can close the window, or even reload the page. The transfer keeps its place in the tray and under **Transaction history**.

When it says the transfer has arrived, the USDC is in the same wallet on PandaSea Testnet, shown as `USDC.ava`. That is PandaSea's name for USDC that came from Avalanche.

:::info Button won't let you continue?
The button always says what is missing, such as "Enter an amount" or "Not enough AVAX". Each message is explained in [Errors & Blockers](/docs/viakit/errors-and-blockers#blockers).
:::

---

## Next Steps

- [How viakit Works](/docs/viakit/how-it-works) — what happened behind that button
- [Chains & Wallets](/docs/viakit/chains-and-wallets) — add Cardano, Midnight or phone wallets
- [UI & Theming](/docs/viakit/ui-and-theming) — change the look, or build your own form
- [Going Live](/docs/viakit/going-live) — what to change before production
