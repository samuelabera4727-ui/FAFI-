import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  scale?: number;
}

export function SafeImage({
  src,
  alt,
  className = '',
  objectPosition = 'center center',
  scale = 1,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F5F1EB] via-[#E8DFD3] to-[#DED2C2] text-[#24211F]/60 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ShoppingBag className="h-8 w-8 stroke-[1.25] text-[#B08A5A]" />
        <span className="mt-2 px-4 text-center text-xs tracking-wide text-[#24211F]/70">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={{
        objectPosition,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
      }}
    />
  );
}
