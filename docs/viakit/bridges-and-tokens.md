---
sidebar_position: 5
sidebar_label: Bridges & Tokens
title: Bridges & Tokens in viakit
description: Use the built-in tokens, add the VIA Router, or bridge your own cross-chain token with viakit.
---

# Bridges & Tokens in viakit

`@viakit/bridge-vialabs` contains **two bridges**. Use either one, or both side by side.

In viakit, a bridge is a plug-in that knows a set of routes. VIA itself is the messaging protocol underneath.

|               | Direct transfers                                          | VIA Router                                |
| ------------- | --------------------------------------------------------- | ----------------------------------------- |
| Function      | `vialabs()`                                               | `viaRouter()`                             |
| What it moves | Tokens with a VIA contract on each chain, including yours | Any pair of tokens the router can connect |
| Route         | One message, straight to the destination                  | One or more hops, chosen by VIA's API     |
| Quotes        | One                                                       | Up to two: cheapest and fastest           |
| Networks      | Mainnet and testnet                                       | Testnet only for now                      |

---

## Direct Transfers

```ts
import { createCore } from '@viakit/core'
import { evm } from '@viakit/chain-evm'
import { vialabs } from '@viakit/bridge-vialabs'
import { viaEvm } from '@viakit/bridge-vialabs/evm'

export const core = createCore({
  chains: [evm()],
  bridges: [vialabs({ chains: [viaEvm()] })],
})
```

Some tokens, such as USDC and USDM, are built in. The [Overview](/docs/viakit/overview#built-in-tokens-and-routes) lists their routes. A route only appears when the chains on both ends are loaded.

To offer only your own tokens, turn the built-in ones off with `vialabs({ builtIn: false, … })`.

---

## VIA Router

The router finds a path between two tokens, which can include a swap or a stop on another chain. VIA's API finds and signs the route. The user approves the token if needed, then sends one transaction.

```ts
import { createCore } from '@viakit/core'
import { evm } from '@viakit/chain-evm'
import { vialabs } from '@viakit/bridge-vialabs'
import { viaEvm } from '@viakit/bridge-vialabs/evm'
import { viaRouter } from '@viakit/bridge-vialabs/router'

export const core = createCore({
  network: 'testnet',
  chains: [evm()],
  bridges: [vialabs({ chains: [viaEvm()] }), viaRouter({ chains: [viaEvm()] })],
})
```

Both bridges are asked for quotes, and the user sees all routes in one list.

The router works on these testnets today: Avalanche Fuji, Base Sepolia, Ethereum Sepolia, Arbitrum Sepolia, Arc Testnet, Upside Testnet and LitVM LiteForge.

:::note
The router's token list is loaded after the app starts, so its tokens join the picker a moment later.
:::

---

## Different Bridges per Network

A plain list of bridges is used on mainnet and testnet. To choose per network, give `bridges` a list for each. This app has the router on testnet only:

```ts
import { createCore } from '@viakit/core'
import { evm } from '@viakit/chain-evm'
import { vialabs } from '@viakit/bridge-vialabs'
import { viaEvm } from '@viakit/bridge-vialabs/evm'
import { viaRouter } from '@viakit/bridge-vialabs/router'

const via = vialabs({ chains: [viaEvm()] })
const router = viaRouter({ chains: [viaEvm()] })

export const core = createCore({
  chains: [evm()],
  bridges: {
    testnet: [via, router],
    mainnet: [via],
  },
})
```

A bridge that isn't in a network's list is never asked for anything there. Set both lists; one can be empty.

---

## Add Your Own Token

If you deployed a cross-chain token with the [VIA contracts](/docs/general/contract-source), viakit can bridge it. You describe the token once: where it is deployed, and what kind of contract it is on each chain.

### Step 1: Pick the contract kind

On EVM chains there are two kinds for your own contracts:

| Kind           | Your contract                                                                | viakit calls                                                                    |
| -------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `lock-release` | A separate bridge contract takes the token from the user, to lock or burn it | `approve`, then `bridge(bytes32 recipient, uint64 destChainId, uint256 amount)` |
| `burn-mint`    | The token is its own bridge, and burns and mints itself                      | `bridge(bytes32 recipient, uint64 destChainId, uint256 amount, string text)`    |

Both kinds also need the public `gateway()` getter, which `ViaIntegrationV1` already gives your contract.

**For the contracts on this site:**

| Contract                                                                            | Kind           | `token`                        |
| ----------------------------------------------------------------------------------- | -------------- | ------------------------------ |
| `VIALockerRelease`, from [Lock & Release Token](/docs/examples/lock-release-token)  | `lock-release` | The ERC20 it locks             |
| `VIAMintBurnTokenMinimal`, from [Burn & Mint Token](/docs/examples/burn-mint-token) | `lock-release` | The same address as `contract` |

:::caution Check your `bridge()` signature
`VIAMintBurnTokenMinimal` burns and mints itself, but its `bridge()` takes three arguments, and `burn-mint` sends four. So describe it as `lock-release`. Users then sign one approval that the contract doesn't need.

To skip that approval, add a fourth `string` argument to your contract's `bridge()` before you deploy, and use `burn-mint`. viakit sends the text empty.
:::

Use the same kind on every EVM chain of your token. For a token on Cardano or Midnight, VIA sets up the route together with you. See the integration paths for [Cardano](/docs/examples/cardano/integration-paths) and [Midnight](/docs/examples/midnight/integration-paths).

### Step 2: Describe the token

Create `src/myToken.ts`:

```ts
import type { TokenConfig } from '@viakit/bridge-vialabs'

export const myToken: TokenConfig = {
  symbol: 'MYT',
  etaSec: 180,
  deployments: [
    {
      chainId: 84532,
      kind: 'lock-release',
      contract: '0x1111111111111111111111111111111111111111',
      token: '0x2222222222222222222222222222222222222222',
      symbol: 'MYT',
      decimals: 18,
    },
    {
      chainId: 43113,
      kind: 'lock-release',
      contract: '0x3333333333333333333333333333333333333333',
      token: '0x4444444444444444444444444444444444444444',
      symbol: 'MYT',
      decimals: 18,
    },
  ],
}
```

**Fields:**

- `symbol` — the asset, one name on every chain. Each deployment has its own `symbol`, which is what users see there
- `etaSec` — the delivery time shown on quotes, in seconds
- `deployments` — one entry per contract
- `contract` — the contract viakit calls `bridge()` on
- `token` — the ERC20 users hold, when it isn't the contract itself. Required for `lock-release`

The addresses above are placeholders. Use the ones from your own deployment.

### Step 3: Pass it to the bridge

```ts
import { createCore } from '@viakit/core'
import { evm } from '@viakit/chain-evm'
import { vialabs } from '@viakit/bridge-vialabs'
import { viaEvm } from '@viakit/bridge-vialabs/evm'
import { myToken } from './myToken'

export const core = createCore({
  network: 'testnet',
  chains: [evm()],
  bridges: [vialabs({ chains: [viaEvm()], tokens: [myToken] })],
})
```

That's it. MYT is now in the token picker, its balance is read for every connected wallet, and quotes include live fees.

### Optional settings

| Field          | On                  | What it does                                                                                                |
| -------------- | ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `limits`       | Token               | `{ min, max }` per transfer, as text: `{ max: '1000' }`                                                     |
| `fee`          | Token or deployment | A fee of yours to show on the quote: `{ amount, token?, deducted? }`                                        |
| `etaSec`       | Deployment          | Delivery time when sending from this chain                                                                  |
| `peers`        | Deployment          | The chain IDs this contract is connected to. Leave it out when every deployment is connected to every other |
| `name`, `icon` | Deployment          | Shown in the UI                                                                                             |

:::caution `fee` and `limits` don't charge or enforce anything on chain
They tell viakit what your contract does, so the user sees the right numbers. They must match your contract.
:::

### If something doesn't match

`createCore` checks your token when the app starts. An address that isn't valid, a missing `token`, a chain that isn't loaded or peers that don't point at each other throw `CONFIG_INVALID` with a message that names the token and the chain.

---

## Show a Token Without Bridging It

To show balances of a token that no bridge moves, list it in `createCore`:

```ts
import { createCore } from '@viakit/core'
import { evm } from '@viakit/chain-evm'

export const core = createCore({
  chains: [evm()],
  tokens: [{ chainId: 8453, id: '0x5555555555555555555555555555555555555555', symbol: 'PTS', decimals: 18 }],
})
```

---

## Next Steps

- [UI & Theming](/docs/viakit/ui-and-theming) — limit the form to your token with `<BridgeWidget tokens={['MYT']} />`
- [Package Options](/docs/viakit/package-options) — every field in detail
- [Lock & Release Token](/docs/examples/lock-release-token) — deploy the contracts
