import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import { WidgetIcon, TerminalIcon, TokenAddIcon, ArrowIcon } from './icons';
import Section from './Section';

type FrontEndItem = {
  icon: ReactNode;
  title: string;
  description: string;
  link: string;
  cta: string;
};

const items: FrontEndItem[] = [
  {
    icon: <WidgetIcon />,
    title: 'viakit Overview',
    description: 'What the kit does, its packages, and the tokens and routes that are built in.',
    link: '/docs/viakit/overview',
    cta: 'View overview',
  },
  {
    icon: <TerminalIcon />,
    title: 'viakit Quickstart',
    description: 'From an empty React app to a delivered testnet transfer.',
    link: '/docs/viakit/quickstart',
    cta: 'View quickstart',
  },
  {
    icon: <TokenAddIcon />,
    title: 'Add Your Own Token',
    description: 'Deployed a token with the VIA contracts? Describe it once, and viakit can move it.',
    link: '/docs/viakit/bridges-and-tokens#add-your-own-token',
    cta: 'View guide',
  },
];

export default function FrontEndSection() {
  return (
    <Section title="Build the Front End" subtitle="viakit puts token transfers in your web app: wallets, quotes, sending and delivery tracking.">
      <div className="grid grid-cols-3 max-lg:grid-cols-2 max-md:grid-cols-1 gap-[1.25rem] mt-8">
        {items.map((item) => (
          <Link
            key={item.title}
            to={item.link}
            className="group flex flex-col py-7 px-6 bg-[#1a1b23] border border-[rgba(100,116,139,0.25)] border-t-2 border-t-[rgba(0,229,229,0.5)] rounded-2xl no-underline cursor-pointer transition-all duration-300 hover:no-underline hover:-translate-y-[3px] hover:border-t-[#00E5E5] hover:shadow-[0_8px_30px_rgba(0,229,229,0.08),0_0_1px_rgba(0,229,229,0.3)]"
          >
            <div className="mb-4">{item.icon}</div>
            <h3 className="text-white font-bold text-[1.05rem] mb-[0.4rem]">{item.title}</h3>
            <p className="text-[#94a3b8] flex-1 mb-4 text-[0.85rem] leading-[1.55]">{item.description}</p>
            <span className="inline-flex items-center gap-[0.35rem] text-[0.8rem] font-semibold text-[#00E5E5] group-hover:gap-[0.6rem] transition-all duration-200">
              {item.cta} <ArrowIcon />
            </span>
          </Link>
        ))}
      </div>
    </Section>
  );
}
