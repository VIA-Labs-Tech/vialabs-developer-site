import React, {useState} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {useNavbarMobileSidebar} from '@docusaurus/theme-common/internal';
import IconExternalLink from '@theme/Icon/ExternalLink';

// The mobile drawer shows the full docs tree as the ONE main menu —
// no primary/secondary split, no "Back to main menu".
// KEEP IN SYNC with sidebars.ts (structure) and doc titles (labels).

type Leaf = {label: string; to: string};
// `to` is optional: a category with it opens that page when its label is clicked.
type Category = {label: string; collapsed: boolean; to?: string; items: Item[]};
type Item = Leaf | Category;

const TREE: Item[] = [
  {label: 'Get Started', to: '/docs/'},
  {
    label: 'Learn',
    collapsed: true,
    items: [
      {label: 'Technology Overview', to: '/docs/general/technology-overview'},
      {label: 'Fees & Gas', to: '/docs/general/fees-and-gas'},
      {label: 'FAQ', to: '/docs/general/faq'},
      {label: 'Troubleshooting', to: '/docs/general/troubleshooting'},
      {label: 'Testnet Tokens', to: '/docs/general/testnet-tokens'},
    ],
  },
  {
    label: 'Build: Contracts',
    collapsed: false,
    items: [
      {
        label: 'EVM',
        collapsed: false,
        items: [
          {label: 'Hello World', to: '/docs/examples/hello-world'},
          {label: 'Burn & Mint Token', to: '/docs/examples/burn-mint-token'},
          {label: 'Lock & Mint Token', to: '/docs/examples/lock-mint-token'},
          {label: 'Lock & Release Token', to: '/docs/examples/lock-release-token'},
          {label: 'Private Oracle', to: '/docs/examples/private-oracle'},
        ],
      },
      {
        label: 'Cardano',
        collapsed: true,
        items: [
          {label: 'Overview & Concepts', to: '/docs/examples/cardano/overview'},
          {label: 'Integration Paths', to: '/docs/examples/cardano/integration-paths'},
          {label: 'Burn & Mint Client', to: '/docs/examples/cardano/mint-burn-client'},
          {label: 'Lock & Release Client', to: '/docs/examples/cardano/lock-release-client'},
        ],
      },
      {
        label: 'Midnight',
        collapsed: true,
        items: [
          {label: 'Overview', to: '/docs/examples/midnight/overview'},
          {label: 'Integration Paths', to: '/docs/examples/midnight/integration-paths'},
          {label: 'Burn & Mint Client', to: '/docs/examples/midnight/mint-burn-client'},
          {label: 'Lock & Release Client', to: '/docs/examples/midnight/lock-release-client'},
        ],
      },
      {
        label: 'Stellar',
        collapsed: true,
        items: [
          {label: 'Overview & Concepts', to: '/docs/examples/stellar/overview'},
          {label: 'Integration Paths', to: '/docs/examples/stellar/integration-paths'},
          {label: 'Burn & Mint Client', to: '/docs/examples/stellar/mint-burn-client'},
        ],
      },
      {
        label: 'Guides',
        collapsed: false,
        items: [
          {label: 'Transfer USDM: Cardano ↔ Midnight', to: '/docs/examples/guides/usdm-cardano-midnight'},
        ],
      },
    ],
  },
  {
    label: 'Build: Front End (viakit)',
    to: '/docs/viakit/overview',
    collapsed: true,
    items: [
      {label: 'Quickstart', to: '/docs/viakit/quickstart'},
      {label: 'How viakit Works', to: '/docs/viakit/how-it-works'},
      {
        label: 'Chains & Wallets',
        to: '/docs/viakit/chains-and-wallets',
        collapsed: true,
        items: [
          {label: 'EVM', to: '/docs/viakit/chains/evm'},
          {label: 'Cardano', to: '/docs/viakit/chains/cardano'},
          {label: 'Midnight', to: '/docs/viakit/chains/midnight'},
          {label: 'Stellar', to: '/docs/viakit/chains/stellar'},
        ],
      },
      {label: 'Bridges & Tokens', to: '/docs/viakit/bridges-and-tokens'},
      {label: 'UI & Theming', to: '/docs/viakit/ui-and-theming'},
      {label: 'Recipes', to: '/docs/viakit/recipes'},
      {label: 'Use as a Wallet Kit', to: '/docs/viakit/wallet-kit'},
      {label: 'Without React', to: '/docs/viakit/without-react'},
      {label: 'Going Live & Troubleshooting', to: '/docs/viakit/going-live'},
      {
        label: 'viakit Reference',
        collapsed: true,
        items: [
          {label: 'Hooks', to: '/docs/viakit/hooks'},
          {label: 'Components', to: '/docs/viakit/components'},
          {label: 'Core API', to: '/docs/viakit/core-api'},
          {label: 'Package Options', to: '/docs/viakit/package-options'},
          {label: 'Errors & Blockers', to: '/docs/viakit/errors-and-blockers'},
        ],
      },
    ],
  },
  {
    label: 'Reference',
    collapsed: false,
    items: [
      {label: 'Contract Source', to: '/docs/general/contract-source'},
      {
        label: 'Contracts',
        collapsed: true,
        items: [
          {label: 'ViaIntegrationV1', to: '/docs/general/ref-via-integration'},
          {label: 'VIAMintBurnTokenMinimal', to: '/docs/general/ref-mint-burn'},
          {label: 'VIALockerRelease', to: '/docs/general/ref-locker-release'},
          {label: 'FeeCollectorV1', to: '/docs/general/ref-fee-collector'},
          {label: 'GasRefundV1', to: '/docs/general/ref-gas-refund'},
        ],
      },
      {label: 'Supported Networks', to: '/docs/general/supported-networks'},
      {label: 'Error Reference', to: '/docs/general/error-reference'},
      {label: 'Audits', to: '/docs/general/audits'},
    ],
  },
  {label: 'Work With Us', to: '/docs/work-with-us/developers'},
  {label: 'Legal & Disclaimers', to: '/docs/legal/disclaimers'},
];

const EXTERNAL_LINKS = [
  {label: 'Main Site', href: 'https://vialabs.tech'},
  {label: 'GitHub', href: 'https://github.com/VIA-Labs-Tech'},
];

function isCategory(item: Item): item is Category {
  return (item as Category).items !== undefined;
}

function isActive(to: string, pathname: string): boolean {
  return pathname === to || pathname === `${to}/`;
}

// True when the current page is this item or sits somewhere under it.
function containsPath(item: Item, pathname: string): boolean {
  if (!isCategory(item)) return isActive(item.to, pathname);
  return (item.to !== undefined && isActive(item.to, pathname)) || item.items.some((c) => containsPath(c, pathname));
}

function LeafItem({item}: {item: Leaf}) {
  const mobileSidebar = useNavbarMobileSidebar();
  const {pathname} = useLocation();
  const active = isActive(item.to, pathname);
  return (
    <li className="menu__list-item">
      <Link
        className={clsx('menu__link', active && 'menu__link--active')}
        to={item.to}
        onClick={() => mobileSidebar.toggle()}>
        {item.label}
      </Link>
    </li>
  );
}

function CategoryItem({item}: {item: Category}) {
  const mobileSidebar = useNavbarMobileSidebar();
  const {pathname} = useLocation();
  // A category opens on its own when the current page is inside it.
  const [collapsed, setCollapsed] = useState(item.collapsed && !containsPath(item, pathname));
  return (
    <li className={clsx('menu__list-item', collapsed && 'menu__list-item--collapsed')}>
      <div className="menu__list-item-collapsible">
        {item.to ? (
          <>
            <Link
              className={clsx('menu__link menu__link--sublist', isActive(item.to, pathname) && 'menu__link--active')}
              // Keep the arrow next to the label, like the categories without a page.
              style={{flex: '0 1 auto'}}
              to={item.to}
              onClick={() => mobileSidebar.toggle()}>
              {item.label}
            </Link>
            <button
              type="button"
              aria-label={`${collapsed ? 'Expand' : 'Collapse'} ${item.label}`}
              aria-expanded={!collapsed}
              className="clean-btn menu__caret"
              onClick={() => setCollapsed((c) => !c)}
            />
          </>
        ) : (
          <a
            role="button"
            tabIndex={0}
            aria-expanded={!collapsed}
            className="menu__link menu__link--sublist menu__link--sublist-caret"
            onClick={() => setCollapsed((c) => !c)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setCollapsed((c) => !c);
              }
            }}>
            {item.label}
          </a>
        )}
      </div>
      {!collapsed && (
        <ul className="menu__list">
          {item.items.map((child, i) =>
            isCategory(child) ? <CategoryItem key={i} item={child} /> : <LeafItem key={i} item={child} />,
          )}
        </ul>
      )}
    </li>
  );
}

export default function NavbarMobilePrimaryMenu(): React.ReactElement {
  const mobileSidebar = useNavbarMobileSidebar();
  return (
    <ul className="menu__list">
      {TREE.map((item, i) =>
        isCategory(item) ? <CategoryItem key={i} item={item} /> : <LeafItem key={i} item={item} />,
      )}
      {EXTERNAL_LINKS.map((link) => (
        <li className="menu__list-item" key={link.href}>
          <a
            className="menu__link"
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => mobileSidebar.toggle()}>
            {link.label}
            <IconExternalLink />
          </a>
        </li>
      ))}
    </ul>
  );
}
