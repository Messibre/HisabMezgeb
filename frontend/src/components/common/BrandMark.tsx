import { useTranslation } from 'react-i18next';

/** The shop's ledger book. Same drawing as public/brand/logo.svg, in theme colours. */
export function BrandIcon({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect width="512" height="512" rx="116" fill="var(--primary)" />
      <g
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="28"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="116" y="92" width="248" height="328" rx="40" />
        <path d="M180 178h120M180 256h64M180 334h120" />
        <path d="M364 226h22a18 18 0 0 1 18 18v24a18 18 0 0 1-18 18h-22" />
        <circle cx="340" cy="256" r="44" fill="var(--primary)" />
      </g>
      <circle cx="340" cy="256" r="15" fill="var(--primary-foreground)" />
    </svg>
  );
}

export default function BrandMark({ className = '' }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <span className={`flex min-w-0 items-center gap-2.5 ${className}`}>
      <BrandIcon />
      <span className="text-lg font-bold leading-tight text-foreground">{t('brand.name')}</span>
    </span>
  );
}
