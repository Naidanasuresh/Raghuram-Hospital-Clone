import React, { useState } from 'react';
import { ImageOff, Sparkles } from 'lucide-react';

/**
 * SafeImage Component
 * High-performance, fallback-protected image component for healthcare UI.
 * Handles loading shimmer, fallback switching, consistent aspect ratios, and error prevention.
 */
export const SafeImage = ({
  src,
  fallbackSrc = '/images/placeholders/generic-medical.svg',
  alt = 'Healthcare image',
  className = '',
  imgClassName = '',
  aspectRatio = '', // e.g. 'aspect-video', 'aspect-[4/3]', 'aspect-[4/5]', 'aspect-square'
  rounded = 'rounded-xl',
  objectFit = 'object-cover',
  isDoctorPlaceholder = false,
  priority = false,
  ...props
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Determine effective source
  const effectiveSrc = hasError ? fallbackSrc : (src || fallbackSrc);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setIsLoading(false);
    }
  };

  const handleLoad = () => {
    setIsLoading(false);
  };

  return (
    <div
      className={`relative overflow-hidden ${rounded} ${aspectRatio} bg-slate-100 ${className}`}
    >
      {/* Loading Skeleton */}
      {isLoading && (
        <div className="absolute inset-0 bg-slate-200 animate-pulse flex items-center justify-center z-10">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-500/30 border-t-emerald-600 animate-spin" />
        </div>
      )}

      {/* Main Image */}
      <img
        src={effectiveSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={handleError}
        onLoad={handleLoad}
        className={`w-full h-full ${objectFit} transition-opacity duration-300 ${
          isLoading ? 'opacity-0' : 'opacity-100'
        } ${imgClassName}`}
        {...props}
      />

      {/* Fallback Display if Error */}
      {hasError && !fallbackSrc && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 text-slate-400 p-4 text-center">
          <ImageOff className="w-8 h-8 mb-2 text-slate-300" />
          <span className="text-xs font-medium">Healthcare Image</span>
        </div>
      )}

      {/* Doctor Placeholder Notice Badge (subtle and professional) */}
      {isDoctorPlaceholder && (
        <div className="absolute bottom-2 left-2 right-2 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] text-slate-200 border border-slate-700/50 flex items-center justify-between shadow-sm">
          <span className="font-medium text-emerald-300 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            Placeholder Photo
          </span>
          <span className="text-[9px] text-slate-400">Original to be updated</span>
        </div>
      )}
    </div>
  );
};

export default SafeImage;
