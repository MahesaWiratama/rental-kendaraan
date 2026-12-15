"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

interface VehicleImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

export function VehicleImage({ src, alt, className = "" }: VehicleImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-zinc-100 text-zinc-400 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-7 w-7" />
        <span className="mt-1.5 text-xs font-medium text-zinc-500">
          Foto belum tersedia
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      className={`object-cover ${className}`}
    />
  );
}
