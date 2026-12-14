export function Logo({ size = 42, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-2.5 ${className}`}>
      <img
        src="/media/logo-dark.png"
        alt=""
        height={size}
        aria-hidden="true"
        className="logo-for-dark w-auto shrink-0 object-contain"
        style={{ height: size }}
      />
      <img
        src="/media/logo-light.png"
        alt=""
        height={size}
        aria-hidden="true"
        className="logo-for-light w-auto shrink-0 object-contain"
        style={{ height: size }}
      />
      <span
        dir="rtl"
        lang="ar"
        style={{ fontFamily: 'var(--font-logo-arabic)' }}
        className="translate-y-2.5 text-[24px] leading-none tracking-normal text-ink"
      >
        الملهم
      </span>
    </span>
  );
}
