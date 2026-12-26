interface BrandLogoProps {
  variant?: 'dark' | 'light';
  showSubtitle?: boolean;
}

export function BrandLogo({ variant = 'dark' }: BrandLogoProps) {
  if (variant === 'light') {
    return (
      <div className="inline-flex items-center bg-white px-3 py-1.5 rounded-md shadow-xs select-none">
        <img
          src="/images/m-treat-logo.png"
          alt="M Treat RO Systems — Drink pure, Live more"
          className="h-9 sm:h-10 w-auto object-contain"
        />
      </div>
    );
  }

  return (
    <div className="inline-flex items-center select-none">
      <img
        src="/images/m-treat-logo.png"
        alt="M Treat RO Systems — Drink pure, Live more"
        className="h-10 sm:h-11 w-auto object-contain"
      />
    </div>
  );
}
