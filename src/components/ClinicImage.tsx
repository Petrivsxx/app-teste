import { useState } from 'react';
import { Stethoscope } from 'lucide-react';

interface ClinicImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export function ClinicImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'eager',
}: ClinicImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-[hsl(var(--accent-soft))] text-[hsl(var(--accent-strong))] ${className}`}
      >
        <Stethoscope className="h-7 w-7 opacity-80" strokeWidth={1.6} />
        {fallbackLabel && (
          <span className="px-4 text-center text-xs font-medium text-[hsl(var(--muted-foreground))]">
            {fallbackLabel}
          </span>
        )}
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
