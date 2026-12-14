export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
  )
}

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Skeleton */}
      <div className="bg-gray-100 py-16">
        <div className="max-w-[1280px] mx-auto px-6">
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/2 mb-8" />
          <Skeleton className="h-12 w-full max-w-xl mb-4" />
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="max-w-[1280px] mx-auto px-6 py-14">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
              <Skeleton className="h-44 w-full" />
              <div className="p-5 space-y-3">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function TutorialsSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* Hero Skeleton */}
      <div className="bg-[#071A30] py-16">
        <div className="max-w-[1280px] mx-auto px-6">
          <Skeleton className="h-12 w-3/4 mb-4 bg-gray-700" />
          <Skeleton className="h-6 w-1/2 mb-8 bg-gray-700" />
          <Skeleton className="h-12 w-full max-w-xl bg-gray-700" />
        </div>
      </div>

      {/* Filter Bar Skeleton */}
      <div className="bg-white border-b border-gray-200 py-4">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="flex gap-2 overflow-x-auto">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-8 w-24 flex-shrink-0" />
            ))}
          </div>
        </div>
      </div>

      {/* Tutorials Grid Skeleton */}
      <div className="max-w-[1280px] mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <Skeleton className="h-44 w-full" />
              <div className="p-5 space-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function CoursesSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Skeleton */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 py-16">
        <div className="max-w-[1280px] mx-auto px-6">
          <Skeleton className="h-12 w-2/3 mb-4" />
          <Skeleton className="h-6 w-1/2 mb-8" />
          <div className="flex gap-4">
            <Skeleton className="h-12 w-64" />
            <Skeleton className="h-12 w-32" />
          </div>
        </div>
      </div>

      {/* Courses Grid Skeleton */}
      <div className="max-w-[1280px] mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
              <Skeleton className="h-48 w-full" />
              <div className="p-5 space-y-3">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <div className="flex gap-2 mt-4">
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-24" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function CourseDetailSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Banner Skeleton */}
      <div className="relative">
        <Skeleton className="h-96 w-full" />
      </div>

      {/* Content Skeleton */}
      <div className="max-w-[1280px] mx-auto px-6 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <Skeleton className="h-8 w-48 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <div>
              <Skeleton className="h-8 w-48 mb-4" />
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="mb-4 p-4 border border-gray-200 rounded-lg">
                  <Skeleton className="h-6 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 border border-gray-200 rounded-xl p-6 space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function TutorialDetailSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header Skeleton */}
      <div className="bg-[#071A30] py-12">
        <div className="max-w-[1200px] mx-auto px-6">
          <Skeleton className="h-10 w-3/4 mb-4 bg-gray-700" />
          <div className="flex gap-4">
            <Skeleton className="h-6 w-24 bg-gray-700" />
            <Skeleton className="h-6 w-32 bg-gray-700" />
            <Skeleton className="h-6 w-28 bg-gray-700" />
          </div>
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="max-w-[1200px] mx-auto px-6 py-12">
        <article className="prose max-w-none space-y-6">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-64 w-full my-8" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-5/6" />
        </article>
      </div>
    </div>
  )
}
