import { useEffect, useState } from 'react';
import { Wrench } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function SafeImage({
  src,
  alt,
  fallbackLabel,
  className = '',
  loading = 'lazy',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFEFEC] to-[#E2E2DC] text-[#5F5F59] p-6 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Wrench className="w-6 h-6 mb-2 opacity-60 text-[#2F4838]" strokeWidth={1.5} />
        <span className="text-xs font-medium leading-relaxed max-w-[20ch]">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
