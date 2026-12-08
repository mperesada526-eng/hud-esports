import Image from 'next/image';
import { Shield } from 'lucide-react';

interface TeamLogoProps {
  src: string | null | undefined;
  alt: string;
  size?: number;
  className?: string;
}

export function TeamLogo({
  src,
  alt,
  size = 32,
  className = '',
}: TeamLogoProps) {
  if (!src) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-lg bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center shrink-0 text-zinc-400 ${className}`}
        title={alt}
      >
        <Shield style={{ width: size * 0.55, height: size * 0.55 }} />
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 flex items-center justify-center ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        width={size}
        height={size}
        className="object-contain w-full h-full drop-shadow-sm"
        unoptimized
      />
    </div>
  );
}