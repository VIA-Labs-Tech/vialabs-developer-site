---
sidebar_position: 8
sidebar_label: Going Live & Troubleshooting
title: "viakit: Going Live & Troubleshooting"
description: What to change before you put a viakit bridge in production, and how to fix common problems.
---

# viakit: Going Live & Troubleshooting

A bridge that works on your machine needs **a few changes before production**: access to VIA's APIs for your domain, your own keys and RPCs, and a decision about networks.

---

## Checklist

- [ ] VIA has allowed your domain ([API Access](#api-access))
- [ ] No private key or project key is in your JavaScript bundle ([Keys](#keys))
- [ ] Your own RPC is set for every EVM chain you rely on
- [ ] `network` is set to what you want users to start on ([Networks](#networks))
- [ ] `storageKey` is your own, and will stay the same
- [ ] Errors are sent to your monitoring ([Errors](#errors))
- [ ] You completed a transfer on the production domain, all the way to delivery

---

## API Access

viakit calls two VIA services from the user's browser:

| Service      | Used for                             | Without access                                                          |
| ------------ | ------------------------------------ | ----------------------------------------------------------------------- |
| Tracking API | Knowing when a transfer is delivered | Transfers still go through, but stay on "awaiting delivery" in your app |
| Router API   | Tokens and quotes of the VIA Router  | The router offers no routes                                             |

**They only answer pages on addresses that VIA has allowed.** `http://localhost:5173` and `http://localhost:3000` are allowed, so everything works while you develop. Your own domain is not, until VIA adds it.

Ask for access on [Discord](https://discord.gg/h4rBhukkWz) before you launch, and name every address your app runs on, such as `https://app.example.com` and your staging site. Nothing changes in your code.

---

## Keys

| Key                             | In the browser?                                          |
| ------------------------------- | -------------------------------------------------------- |
| Blockfrost (Cardano)            | **No.** Put a proxy in front and pass its `url`          |
| Blockfrost (Midnight, optional) | **No.** Same, with a full `https://` URL                 |
| RPC URL with a key in it        | Only if the provider lets you restrict it to your domain |
| WalletConnect project ID        | Yes. Restrict it to your domain in the Reown dashboard   |

A Blockfrost proxy with nginx:

```nginx
location /blockfrost-mainnet/ {
  proxy_pass https://cardano-mainnet.blockfrost.io/api/v0/;
  proxy_ssl_server_name on;
  proxy_set_header project_id "YOUR_MAINNET_KEY";
}
```

```ts
cardano({ blockfrost: { mainnet: { url: '/blockfrost-mainnet' } } })
```

---

## Networks

| You set              | What users get                                       |
| -------------------- | ---------------------------------------------------- |
| `network: 'mainnet'` | Always start on mainnet                              |
| Nothing              | Their last choice, or **testnet** on the first visit |

`network` only decides where the app starts. If you want one network only, also hide the switch: `<Header showNetworkToggle={false} />`.

To try a bridge on testnet before your mainnet users see it, give `createCore` [a list of bridges per network](/docs/viakit/bridges-and-tokens#different-bridges-per-network).

---

## Saved Data

Connected wallets, transfers and preferences are kept in the browser's `localStorage`, under your `storageKey`. If you change the key, your users' transfer history and running transfers are no longer found.

---

## Errors

`core.on('error')` hears about every action that failed and every background problem your app should know about. Connect it to your monitoring once, next to where you create the core:

```ts
import { core } from './core'

core.on('error', (error) => {
  console.error(error.code, error.message, error.cause)
})

core.on('transfer:failed', (transfer) => {
  console.error(transfer.id, transfer.error?.code, transfer.error?.message)
})
```

A failed transfer is a separate event, so listen to both.

---

## Troubleshooting

### Logos are missing during development

Vite bundled the logo package in advance. Add this to `vite.config.ts` and restart:

```ts
optimizeDeps: { exclude: ['@viakit/icons'] },
```

The [`viakit()` plugin](/docs/viakit/chains-and-wallets#the-vite-plugin) does the same for you.

### A transfer arrived, but still says it is on its way

The tracking API isn't answering your page. A CORS error in the browser's console means that VIA hasn't allowed the address you are on. In development, use `http://localhost:5173` or `http://localhost:3000`. For a real domain, see [API Access](#api-access).

### `viakit: wrap your app in <CoreProvider core={core}>`

A viakit component or hook is used outside the provider. Move it inside.

### `CONFIG_INVALID` when the app starts

Something in `createCore` doesn't fit together. The message names it: a token on a chain you didn't load, a missing Blockfrost setting, the same chain family twice.

### A token or route is missing from the picker

- Both chains have to be loaded, and belong to the network the app is on
- The family needs its VIA entry: `viaEvm()`, `viaCardano()` or `viaMidnight()`
- `chains` and `tokens` on the widget hide everything they don't list
- With a source wallet picked and no source chain yet, only tokens of that wallet's family are listed
- Router tokens appear a moment after the app starts

### "This may already have been sent"

The page closed or the wallet failed while it was signing, and viakit can't tell whether the transaction went out. Ask the user to look at the activity in their wallet. If nothing was sent, trying again from the status window is safe.

### The bundler can't find a Midnight package

viakit is developed and tested with npm. With a package manager that keeps dependencies strictly apart, such as pnpm, some packages the Midnight libraries rely on may not be found.

### My wallet isn't listed

- It must be installed and enabled for the site
- Lace is not supported on Cardano or Midnight
- Trust Wallet on a phone has no testnets, so it is only offered on mainnet
- 1AM is hidden on Cardano while it is connected on Midnight, and the other way around

### Editing `core.ts` leaves the old core running

When you save the file during development, Vite runs it again and creates a second core. To stop the old one first, add this to `src/core.ts`:

```ts
import.meta.hot?.dispose(() => core.destroy())
```

---

## Need Help?

- [Errors & Blockers](/docs/viakit/errors-and-blockers) — every code and what it means
- [VIA Scan](https://scan.vialabs.tech) — look up a transfer by its transaction
- [Discord](https://discord.gg/h4rBhukkWz) — ask the team
