---
sidebar_position: 11
sidebar_label: Core API
title: viakit Core API Reference
description: createCore options and every store, action, event and helper in @viakit/core.
---

# viakit Core API Reference

`@viakit/core` is the engine under every viakit app. **`createCore()` returns one object** that holds all state and every action.

```ts
import { createCore } from '@viakit/core'
```

---

## `createCore()`

```ts
import { createCore } from '@viakit/core'
import { evm } from '@viakit/chain-evm'
import { vialabs } from '@viakit/bridge-vialabs'
import { viaEvm } from '@viakit/bridge-vialabs/evm'

export const core = createCore({
  network: 'mainnet',
  storageKey: 'my-app',
  chains: [evm()],
  bridges: [vialabs({ chains: [viaEvm()] })],
})
```

**Options:**

| Option       | Type                          | Default                              | What it does                                                                                                                                                                                      |
| ------------ | ----------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chains`     | `Adapter[]`                   | Required                             | The chain families, one entry each: `evm()`, `cardano()`, `midnight()`, `stellar()`                                                                                                               |
| `bridges`    | `Bridge[]` or `object`        | None                                 | The bridges to ask for quotes: one list for both networks, or [a list per network](/docs/viakit/bridges-and-tokens#different-bridges-per-network). Without any you still get wallets and balances |
| `network`    | `'mainnet' \| 'testnet'`      | The user's last choice, else testnet | The network to start on                                                                                                                                                                           |
| `tokens`     | `AppToken[]`                  | None                                 | Extra tokens to read balances of. No bridge needed                                                                                                                                                |
| `exclude`    | `` `${family}/${wallet}`[] `` | None                                 | Wallets never to offer, such as `'evm/rabby'`                                                                                                                                                     |
| `storageKey` | `string`                      | `'viakit'`                           | Prefix for everything saved                                                                                                                                                                       |
| `storage`    | `KeyValueStorage`             | `localStorage`                       | Where to save. Anything with `getItem`, `setItem` and `removeItem`                                                                                                                                |
| `log`        | `Logger`                      | Warnings and errors to the console   | Where log lines go: `{ debug, warn, error }`                                                                                                                                                      |
| `autoStart`  | `boolean`                     | `true` in a browser                  | Look for wallets, reconnect, and follow transfers                                                                                                                                                 |

An `AppToken` is `{ chainId, id, symbol, decimals, asset?, name?, icon? }`. `asset` is the name shared across chains. Without it, the symbol up to its first dot is used, so `USDC.ava` counts as `USDC`.

`createCore` checks your setup and throws `CONFIG_INVALID` when something doesn't fit, such as the same family twice or a token on a chain you didn't load.

:::tip
Create it once, in a file of its own. Two cores with the same `storageKey` on one page would share saved data.
:::

---

## Stores

Most parts of the core are stores. They all read the same way:

| Function                | What it does                                                         |
| ----------------------- | -------------------------------------------------------------------- |
| `get()`                 | The value now                                                        |
| `subscribe(fn)`         | Calls `fn` now and on every change. Returns a function that stops it |
| `select(pick, equals?)` | A store of one part, which changes only when that part does          |

| Store            | Value                                                |
| ---------------- | ---------------------------------------------------- |
| `core.network`   | `'mainnet'` or `'testnet'`                           |
| `core.chains`    | `{ network, chains, bridges, tokens }`               |
| `core.wallets`   | `{ families, needsReconnect, pairing, restoring }`   |
| `core.balances`  | `{ entries, loading }`                               |
| `core.bridge`    | The form: `selection`, `quotes`, `blockers` and more |
| `core.routes`    | `Route[]`                                            |
| `core.transfers` | `{ transfers }`                                      |

The fields of each are described with the matching hook in [Hooks](/docs/viakit/hooks).

---

## `core.ready`

A promise that resolves when wallets have been found and saved ones are reconnected. It doesn't wait for a bridge that is still loading its routes.

---

## `core.network`

### `set(network)`

Switches the whole app to the other network.

- Rejects with `BUSY` while a transfer is being signed or sent
- If the other network can't be set up, nothing changes

---

## `core.wallets`

| Action                 | What it does                                                                                    |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `connect(wallet)`      | Connects, and resolves to the session. Called twice for one wallet, it returns the same promise |
| `cancel(wallet)`       | Ends a connection in progress. `connect` then rejects with `USER_REJECTED`                      |
| `disconnect(wallet)`   | Disconnects                                                                                     |
| `setPreferred(wallet)` | Makes it the wallet the core uses for its family                                                |

Pass the `wallet` object from the store, for example `families[0].available[0].wallet`.

---

## `core.families`

Each chain family you loaded, by name: `evm`, `cardano`, `midnight` and `stellar`.

| Member                  | What it is                                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------------------------- |
| `client(chain)`         | Reads a chain, with no wallet. `evm` takes a chain ID, the others a network name such as `'preprod'` |
| `wallet`                | The preferred connected wallet with its own API, or `undefined`                                      |
| `wallets`               | Every connected wallet of the family                                                                 |
| `walletClient(chainId)` | EVM only. viem's wallet client, or `undefined`                                                       |

`wallet` and `wallets` are as of the moment you read them. To hear of changes, subscribe to `core.wallets`. Examples are in [Use as a Wallet Kit](/docs/viakit/wallet-kit).

---

## `core.balances`

`entries` is a record of `Balance` by key. Build the key with `balanceKey(chainId, owner, tokenId)`.

### `refresh()`

Reads every balance again now. While something is subscribed this also happens every 30 seconds.

---

## `core.bridge`

| Action                                       | What it does                                                          |
| -------------------------------------------- | --------------------------------------------------------------------- |
| `set({ from, to, amount })`                  | Changes the selection. A side is a `Token` or a `Chain`               |
| `setDefaults({ from, to, asset })`           | Fills the form by chain ID and asset name                             |
| `pick(side, token, wallet?)`                 | Picks a token on `'from'` or `'to'`                                   |
| `max()`                                      | The sender's whole balance becomes the amount                         |
| `setRecipient(address)`, `resetRecipient()`  | Sends elsewhere, or back to the user's own wallet                     |
| `setSourceWallet(wallet)`                    | Sends from this wallet                                                |
| `swap()`, `reset()`                          | Turns the form around, or empties it                                  |
| `pickQuote(id)`                              | Chooses another quote                                                 |
| `submit()`                                   | Asks for a fresh quote, then starts the transfer and resolves to it   |
| `acceptPriceChange()`, `cancelPriceChange()` | Answers a `PRICE_CHANGED`                                             |
| `link()`                                     | The form as IDs, to put in a URL                                      |
| `open(link)`                                 | Fills the form from a link, and switches network if the link needs it |

### What `submit()` rejects with

| Code                   | Why                                                            |
| ---------------------- | -------------------------------------------------------------- |
| `PRICE_CHANGED`        | The price moved. `priceChanged` in the store holds both quotes |
| `INVALID_INPUT`        | Something is blocking, or the selection changed meanwhile      |
| `NO_ROUTE`             | The chosen route is no longer available                        |
| `BUSY`                 | Already submitting, or this wallet is sending another transfer |
| `WALLET_NOT_CONNECTED` | The sending wallet is gone                                     |

---

## `core.transfers`

| Function                | What it does                                                                                          |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| `find(id)`              | One transfer, or `undefined`                                                                          |
| `display(record, now?)` | Everything a UI shows for it. See [`useTransferDisplay`](/docs/viakit/hooks#usetransferdisplayid-now) |
| `chips(now?)`           | The transfers to show in a tray, each with its display                                                |
| `retry(id, { force }?)` | Continues a failed transfer                                                                           |
| `actions(id)`           | What the user can do about it, if the bridge offers anything                                          |
| `dismiss(id)`           | Leaves it out of `chips()` and keeps it in the list                                                   |
| `remove(id)`            | Deletes it                                                                                            |

### `retry(id, { force }?)`

Continues where the transfer stopped. What was already sent is only confirmed. If nothing was sent yet, the bridge is asked for a new quote first:

- Same price: it runs again
- Different price: the new amounts are saved on the transfer and it rejects with `PRICE_CHANGED`. Calling `retry` once more accepts them

A transfer that failed with `MAYBE_SENT` needs `force: true`. Only pass it after the user has looked at their wallet's activity and confirmed that nothing went out.

### A transfer record

| Field                              | What it is                                                              |
| ---------------------------------- | ----------------------------------------------------------------------- |
| `id`, `network`                    | Its ID, and the network it belongs to                                   |
| `status`                           | `running`, `awaiting-delivery`, `delivered`, `needs-action` or `failed` |
| `quote`                            | The quote it runs: tokens, amounts, costs, bridge                       |
| `selection`                        | `{ sender, recipient }`                                                 |
| `source`                           | The wallet that sends, as `family/id`                                   |
| `steps`                            | Each wallet step, with its `label` and `state`                          |
| `delivery`                         | What the bridge last said about the delivery                            |
| `sourceTx`                         | The transaction the delivery is tracked from                            |
| `error`                            | `{ code, message }` when it failed                                      |
| `createdAt`, `sentAt`, `updatedAt` | Milliseconds since 1970                                                 |

---

## `core.on(event, fn)`

Listens to an event. Returns a function that stops it.

| Event                 | Gets             | When                                                          |
| --------------------- | ---------------- | ------------------------------------------------------------- |
| `wallet:connected`    | `SessionState`   | A wallet connected, also after a reload                       |
| `wallet:disconnected` | `SessionState`   | A wallet left                                                 |
| `transfer:updated`    | `TransferRecord` | Any change to a transfer                                      |
| `transfer:delivered`  | `TransferRecord` | It arrived                                                    |
| `transfer:failed`     | `TransferRecord` | It failed. The reason is in `error`                           |
| `error`               | `KitError`       | An action was rejected, or something failed in the background |

A price change, and the user cancelling a connection in your app, are not reported as `error`.

```ts
import { core } from './core'

const stop = core.on('transfer:delivered', (transfer) => {
  console.log(`${transfer.quote.end.symbol} arrived on ${transfer.quote.end.chain.name}`)
})
```

:::note
Use events for side effects such as notifications and analytics. To show state, read the stores.
:::

---

## Other Parts

| Function                                | What it does                                                                    |
| --------------------------------------- | ------------------------------------------------------------------------------- |
| `core.address.normalize(input, chain)`  | An address in the one spelling the core uses, for comparing                     |
| `core.preferences.load(name, fallback)` | Reads a UI preference of your app                                               |
| `core.preferences.save(name, value)`    | Saves one, under your `storageKey`                                              |
| `core.destroy()`                        | Stops everything: polling, tracking and listeners. Wallets are not disconnected |

---

## Helpers

Also exported from `@viakit/core`:

### Amounts

| Function                         | What it does                                                           | Example                                        |
| -------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------- |
| `toUnits(text, decimals)`        | Text to exact units. Throws `INVALID_INPUT` if it isn't a valid amount | `toUnits('100.5', 6)` → `100500000n`           |
| `formatUnits(value, decimals)`   | Exact units to text                                                    | `formatUnits(100500000n, 6)` → `'100.5'`       |
| `formatDisplay(value, decimals)` | Short text for a UI, cut to 6 decimals and never rounded               | `formatDisplay(2999999900n, 9)` → `'2.999999'` |
| `compareAmounts(a, b)`           | Compares two amounts, also with different decimals. For sorting        |                                                |
| `formatReceived(quote)`          | What a quote delivers, as short text                                   |                                                |

### Finding things

| Function                                              | What it does                              |
| ----------------------------------------------------- | ----------------------------------------- |
| `allSessions(state)`                                  | Every connected wallet                    |
| `sessionsOfFamily(state, family)`                     | The connected wallets of one family       |
| `preferredSession(state, family)`                     | The preferred one                         |
| `sessionForAddress(state, address)`                   | The connected wallet that owns an address |
| `walletByKey(state, key)`, `sessionByKey(state, key)` | A wallet by `family/id`                   |
| `chainLookup(chains)`                                 | A function that finds a chain by ID       |
| `walletKey(wallet)`, `balanceKey(…)`, `tokenKey(…)`   | The keys the core uses                    |
| `sameToken(a, b)`, `sameWallet(a, b)`                 | Whether two are the same                  |

`state` is the value of `core.wallets`.

### Errors, links and storage

| Function                                           | What it does                                                     |
| -------------------------------------------------- | ---------------------------------------------------------------- |
| `isCoreError(error)`                               | Whether it is one of viakit's errors, with a `code`              |
| `errorMessage(error)`                              | The text of anything that was thrown                             |
| `linkFromQuery(query)`, `linkToQuery(link, query)` | A form link from and to a URL's query                            |
| `explorerAddressUrl(chain, address)`               | The address on the chain's explorer                              |
| `browserStorage()`, `memoryStorage()`              | `localStorage`, or storage that is gone after a reload           |
| `shallowEqual`                                     | For `select` and `useStore`, when you pick a new array or object |

---

## Related

- [Package Options](/docs/viakit/package-options) — what goes into `chains` and `bridges`
- [Errors & Blockers](/docs/viakit/errors-and-blockers) — every code
- [Without React](/docs/viakit/without-react) — the core in use
