import Image from 'next/image';
import { cn } from '@/utils/cn';

/** The DPA logo: gold mark on a navy circle (transparent artwork, so the circle matches the theme). */
export function BrandMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full bg-navy shadow-soft ring-1 ring-black/10', className)}
      style={{ width: size, height: size }}
    >
      <Image src="/logo-mark.png" alt="DPA" width={size} height={size} priority className="p-[7%]" style={{ width: size, height: size }} />
    </span>
  );
}
