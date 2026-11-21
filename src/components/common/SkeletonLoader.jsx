import React from 'react';

/**
 * Skeleton Loader Components for Low Network & Async Hydration
 * Uses smooth shimmering placeholders styled to match the linen & stone palette (#FAF7F2, #E7E3DC)
 */

export const SkeletonShimmer = ({ className = '' }) => (
  <div className={`bg-[#E7E3DC]/70 animate-pulse rounded-md ${className}`} />
);

export const CardSkeleton = () => (
  <div className="card-premium p-6 rounded-xl border border-[#E7E3DC] bg-white space-y-4 shadow-soft-sm">
    <div className="flex items-center gap-4">
      <SkeletonShimmer className="w-16 h-20 rounded-lg shrink-0" />
      <div className="space-y-2 flex-1">
        <SkeletonShimmer className="h-3.5 w-1/3" />
        <SkeletonShimmer className="h-5 w-3/4" />
        <SkeletonShimmer className="h-3 w-1/2" />
      </div>
    </div>
    <div className="space-y-2 pt-2">
      <SkeletonShimmer className="h-3 w-full" />
      <SkeletonShimmer className="h-3 w-5/6" />
    </div>
    <div className="pt-3 border-t border-[#E7E3DC] flex justify-between items-center">
      <SkeletonShimmer className="h-3 w-1/3" />
      <SkeletonShimmer className="h-7 w-20 rounded-md" />
    </div>
  </div>
);

export const PageSkeleton = () => {
  return (
    <div className="min-h-screen w-full bg-[#FAF7F2] text-[#2A2A2E] animate-in fade-in duration-300">
      
      {/* Top Bar Skeleton */}
      <div className="bg-[#1C1917] h-9 px-4 flex items-center justify-between">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <SkeletonShimmer className="h-3.5 w-48 bg-stone-700" />
          <SkeletonShimmer className="h-3.5 w-36 bg-stone-700 hidden sm:block" />
        </div>
      </div>

      {/* Navbar Skeleton */}
      <div className="bg-white/90 border-b border-[#E7E3DC] h-20 px-4 sm:px-8 flex items-center">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <div className="flex items-center gap-3">
            <SkeletonShimmer className="w-12 h-12 rounded-lg" />
            <div className="space-y-1.5">
              <SkeletonShimmer className="h-5 w-40 sm:w-56" />
              <SkeletonShimmer className="h-3 w-28 sm:w-44" />
            </div>
          </div>
          <div className="hidden md:flex gap-6">
            <SkeletonShimmer className="h-4 w-16" />
            <SkeletonShimmer className="h-4 w-16" />
            <SkeletonShimmer className="h-4 w-16" />
            <SkeletonShimmer className="h-4 w-16" />
          </div>
          <SkeletonShimmer className="h-10 w-36 rounded-lg hidden sm:block" />
        </div>
      </div>

      {/* Hero Section Skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <SkeletonShimmer className="h-6 w-52 rounded-full" />
            <SkeletonShimmer className="h-12 sm:h-16 w-4/5" />
            <SkeletonShimmer className="h-10 sm:h-14 w-3/5" />
            <div className="space-y-2 pt-2 max-w-lg">
              <SkeletonShimmer className="h-4 w-full" />
              <SkeletonShimmer className="h-4 w-5/6" />
              <SkeletonShimmer className="h-4 w-3/4" />
            </div>
            <div className="flex gap-4 pt-4">
              <SkeletonShimmer className="h-12 w-36 rounded-lg" />
              <SkeletonShimmer className="h-12 w-40 rounded-lg" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-[#E7E3DC] max-w-xl">
              <SkeletonShimmer className="h-12 w-full rounded-lg" />
              <SkeletonShimmer className="h-12 w-full rounded-lg" />
              <SkeletonShimmer className="h-12 w-full rounded-lg" />
              <SkeletonShimmer className="h-12 w-full rounded-lg" />
            </div>
          </div>
          <div className="lg:col-span-5 hidden lg:block">
            <SkeletonShimmer className="h-[440px] w-full rounded-xl" />
          </div>
        </div>
      </div>

      {/* Cards Section Skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[#E7E3DC]">
        <div className="space-y-2 mb-8 text-center max-w-xl mx-auto">
          <SkeletonShimmer className="h-4 w-32 mx-auto" />
          <SkeletonShimmer className="h-8 w-64 mx-auto" />
          <SkeletonShimmer className="h-4 w-80 mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>

    </div>
  );
};

export default PageSkeleton;
