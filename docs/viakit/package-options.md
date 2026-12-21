---
sidebar_position: 12
sidebar_label: Package Options
title: viakit Package Options Reference
description: Every option of the chain packages, the VIA Labs adapter, WalletConnect and the Vite plugin.
---

# viakit Package Options Reference

Every option of every package you pass to `createCore`. Most apps need only a few. **Anything not listed as required can be left out.**

The chain packages have their options on the page of their family:

| Function                                             | Import from              |
| ---------------------------------------------------- | ------------------------ |
| [`evm()`](/docs/viakit/chains/evm#options)           | `@viakit/chain-evm`      |
| [`cardano()`](/docs/viakit/chains/cardano#options)   | `@viakit/chain-cardano`  |
| [`midnight()`](/docs/viakit/chains/midnight#options) | `@viakit/chain-midnight` |
| [`stellar()`](/docs/viakit/chains/stellar#options)   | `@viakit/chain-stellar`  |

The others are on this page:

| Function                            | Import from                     |
| ----------------------------------- | ------------------------------- |
| [`vialabs()`](#vialabs)             | `@viakit/bridge-vialabs`        |
| [`viaRouter()`](#viarouter)         | `@viakit/bridge-vialabs/router` |
| [`walletconnect()`](#walletconnect) | `@viakit/walletconnect`         |
| [`viakit()`](#viakit)               | `@viakit/vite`                  |

---

## `vialabs()`

| Option    | Type            | Default  | What it does                                                                        |
| --------- | --------------- | -------- | ----------------------------------------------------------------------------------- |
| `chains`  | `ViaFamily[]`   | Required | One entry per chain family, see below                                               |
| `tokens`  | `TokenConfig[]` | None     | Your own tokens                                                                     |
| `builtIn` | `boolean`       | `true`   | Include the built-in tokens                                                         |
| `scan`    | `object`        | VIA Scan | `api` is where deliveries are tracked, `site` is where links go. Set either or both |

**Chain entries:**

| Entry           | Import from                       | Options                                                                   |
| --------------- | --------------------------------- | ------------------------------------------------------------------------- |
| `viaEvm()`      | `@viakit/bridge-vialabs/evm`      | None                                                                      |
| `viaCardano()`  | `@viakit/bridge-vialabs/cardano`  | None                                                                      |
| `viaMidnight()` | `@viakit/bridge-vialabs/midnight` | `zkUrl`: where the proving files are served. Default `'/viakit/midnight'` |

Each entry needs its chain package in `chains` of `createCore`.

### `TokenConfig`

| Field         | Type           | What it is                                                                    |
| ------------- | -------------- | ----------------------------------------------------------------------------- |
| `symbol`      | `string`       | The asset, one name across all chains                                         |
| `deployments` | `Deployment[]` | One per chain                                                                 |
| `etaSec`      | `number`       | Expected delivery time, in seconds                                            |
| `limits?`     | `object`       | `min` and `max`, the smallest and largest amount, as text. Set either or both |
| `fee?`        | `FeeConfig`    | A fee to show on quotes                                                       |

### `Deployment`

| Field             | Type       | What it is                                                                |
| ----------------- | ---------- | ------------------------------------------------------------------------- |
| `chainId`         | `number`   | The chain                                                                 |
| `kind`            | `string`   | How the contract moves the token, see below                               |
| `contract`        | `string`   | The contract that bridges                                                 |
| `token?`          | `string`   | The token users hold, when it isn't the contract itself                   |
| `symbol`          | `string`   | The symbol on this chain                                                  |
| `decimals`        | `number`   | The decimals on this chain                                                |
| `name?`, `icon?`  | `string`   | For the UI                                                                |
| `peers?`          | `number[]` | The chains this contract is connected to. Default: every other deployment |
| `confirmations?`  | `number`   | Confirmations to wait for. Required for Cardano and Midnight              |
| `fee?`, `etaSec?` |            | Replace the token's, when sending from here                               |

**Kinds:**

| Kind                   | Chain                                                  | `token`                               |
| ---------------------- | ------------------------------------------------------ | ------------------------------------- |
| `burn-mint`            | EVM                                                    | Not needed: the contract is the token |
| `burn-mint-cardano`    | EVM, for a token that also goes to Cardano or Midnight | Not needed: the contract is the token |
| `lock-release`         | EVM                                                    | Required                              |
| `usdc-manager`         | EVM                                                    | Required                              |
| `cardano-lock-release` | Cardano                                                | Required                              |
| `midnight-gateway`     | Midnight                                               | Required                              |

### `FeeConfig`

| Field       | Type      | What it is                                                                          |
| ----------- | --------- | ----------------------------------------------------------------------------------- |
| `amount`    | `string`  | The fee, as text                                                                    |
| `token?`    | `string`  | The token it is paid in, by its ID on the sending chain. Default: the bridged token |
| `deducted?` | `boolean` | It is taken out of the amount                                                       |

A `fee` only tells viakit what to **show**. Your contract decides what is charged. For a full example, see [Add Your Own Token](/docs/viakit/bridges-and-tokens#add-your-own-token).

---

## `viaRouter()`

| Option   | Type          | Default       | What it does                    |
| -------- | ------------- | ------------- | ------------------------------- |
| `chains` | `ViaFamily[]` | Required      | The same entries as `vialabs()` |
| `api`    | `string`      | VIA Labs' API | Where to ask for routes         |
| `scan`   | `object`      | VIA Scan      | As on `vialabs()`               |

See [VIA Router](/docs/viakit/bridges-and-tokens#via-router).

---

## `walletconnect()`

| Option      | Type              | Default        | What it does                                                              |
| ----------- | ----------------- | -------------- | ------------------------------------------------------------------------- |
| `projectId` | `string`          | Required       | From [cloud.reown.com](https://cloud.reown.com)                           |
| `metadata`  | `object`          | From your page | How your app appears in the wallet: `name`, `description`, `url`, `icons` |
| `storage`   | `KeyValueStorage` | `localStorage` | Where to keep the pairing                                                 |

```ts
import { evm } from '@viakit/chain-evm'
import { walletconnect } from '@viakit/walletconnect'
import { wcEvm } from '@viakit/walletconnect/evm'

const wc = walletconnect({ projectId: import.meta.env.VITE_WC_PROJECT_ID })

evm({ walletconnect: wcEvm(wc) })
```

For Cardano, use `wcCardano` from `@viakit/walletconnect/cardano`. Both can share one `wc`.

---

## `viakit()`

The Vite plugin. It makes the logos load in development, finds out which chain packages you installed, and adds only what those need.

| Option     | Type      | Default        | What it does                         |
| ---------- | --------- | -------------- | ------------------------------------ |
| `cardano`  | `boolean` | Detected       | Force the Cardano setup on or off    |
| `midnight` | `boolean` | Detected       | Force the Midnight setup on or off   |
| `root`     | `string`  | Current folder | Where to look for installed packages |

See [The Vite Plugin](/docs/viakit/chains-and-wallets#the-vite-plugin).

---

## Related

- [Core API](/docs/viakit/core-api#createcore) — where these go
- [Chains & Wallets](/docs/viakit/chains-and-wallets) — how to choose and set up chains
- [Bridges & Tokens](/docs/viakit/bridges-and-tokens) — how to choose and set up bridges
