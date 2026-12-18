import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'VIA Labs Developer Docs',
  tagline: 'Cross-chain infrastructure documentation for builders',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: 'https://developer.vialabs.tech',
  baseUrl: '/',
  // Every page lives at page/index.html, so links, canonical tags, and the sitemap use a trailing slash.
  trailingSlash: true,

  organizationName: 'VIA-Labs-Tech',
  projectName: 'vialabs-developer-site',

  onBrokenLinks: 'throw',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  markdown: {
    mermaid: true,
    // Docusaurus 3.10 made `future.v4: true` disable the MDX v1 compat layer,
    // which turns every `:::type Title` admonition into raw text. Keep it on
    // until the docs are migrated to the `:::type[Title]` syntax.
    mdx1Compat: {
      comments: true,
      admonitions: true,
      headingIds: true,
    },
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  themes: ['@docusaurus/theme-mermaid'],
  plugins: [
    function tailwindPlugin() {
      return {
        name: 'tailwind-plugin',
        configurePostCss(postcssOptions) {
          postcssOptions.plugins.push(require('tailwindcss'));
          postcssOptions.plugins.push(require('autoprefixer'));
          return postcssOptions;
        },
      };
    },
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl:
            'https://github.com/VIA-Labs-Tech/vialabs-developer-site/tree/main/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    // Social card for X / Slack / Discord link previews (og:image + twitter:image).
    image: 'img/via-labs-social-card.png',
    metadata: [
      {name: 'twitter:site', content: '@VIA_Labs'},
      {name: 'twitter:image:alt', content: 'VIA Labs Developer Docs'},
      {property: 'og:image:width', content: '1200'},
      {property: 'og:image:height', content: '630'},
      {property: 'og:image:alt', content: 'VIA Labs Developer Docs'},
    ],
    colorMode: {
      defaultMode: 'dark',
      disableSwitch: true,
      respectPrefersColorScheme: false,
    },
    navbar: {
      title: 'Home',
      logo: {
        alt: 'VIA Labs',
        src: 'img/logo-light.png',
        srcDark: 'img/logo-light.png',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Documentation',
        },
        {
          href: 'https://vialabs.tech',
          label: 'Main Site',
          position: 'right',
        },
        {
          href: 'https://github.com/VIA-Labs-Tech',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentation',
          items: [
            {
              label: 'Getting Started',
              to: '/docs/examples/hello-world',
            },
            {
              label: 'Contract Source',
              to: '/docs/general/contract-source',
            },
            {
              label: 'Supported Networks',
              to: '/docs/general/supported-networks',
            },
            {
              label: 'viakit',
              to: '/docs/viakit/overview',
            },
          ],
        },
        {
          title: 'Quickstarts',
          items: [
            {
              label: 'Hello World',
              to: '/docs/examples/hello-world',
            },
            {
              label: 'Burn & Mint Token',
              to: '/docs/examples/burn-mint-token',
            },
            {
              label: 'Private Oracle',
              to: '/docs/examples/private-oracle',
            },
            {
              label: 'viakit',
              to: '/docs/viakit/quickstart',
            },
          ],
        },
        {
          title: 'Links',
          items: [
            {
              label: 'VIA Labs',
              href: 'https://vialabs.tech',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/VIA-Labs-Tech',
            },
            {
              label: 'X / Twitter',
              href: 'https://x.com/VIA_Labs',
            },
          ],
        },
      ],
      copyright: `Copyright \u00A9 ${new Date().getFullYear()} VIA Labs LLC`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['solidity', 'bash', 'json'],
    },
    mermaid: {
      theme: {dark: 'dark', light: 'default'},
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
