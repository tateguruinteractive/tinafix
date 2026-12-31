import Image from 'next/image';

export const COMPANY_LOGO_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-12-30_at_19.58.22_8cc10b51.jpeg';

interface BrandLogoProps {
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  priority?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-8 w-[104px]',
  md: 'h-10 w-[130px]',
  lg: 'h-11 sm:h-12 w-[144px] sm:w-[156px]',
  xl: 'h-14 sm:h-16 w-[182px] sm:w-[208px]',
};

const SIZES_ATTR: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: '104px',
  md: '130px',
  lg: '156px',
  xl: '208px',
};

export function BrandLogo({
  alt = 'Tinafix Electronics & Electricals',
  size = 'md',
  priority = false,
  className = '',
}: BrandLogoProps) {
  return (
    <span
      className={`relative block shrink-0 overflow-hidden mix-blend-multiply dark:mix-blend-screen print:mix-blend-normal ${SIZE_CLASSES[size]} ${className}`}
    >
      <Image
        src={COMPANY_LOGO_SRC}
        alt={alt}
        fill
        sizes={SIZES_ATTR[size]}
        priority={priority}
        referrerPolicy="no-referrer"
        className="object-cover object-center brightness-[1.01] contrast-[1.04] dark:contrast-[1.1] dark:invert dark:hue-rotate-180 dark:saturate-[1.35] print:filter-none select-none"
      />
    </span>
  );
}
