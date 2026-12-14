import { Skeleton } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* Search Header Skeleton */}
      <div className="bg-white border-b border-gray-200 py-6">
        <div className="max-w-[1280px] mx-auto px-6">
          <Skeleton className="h-10 w-64 mb-4" />
          <Skeleton className="h-12 w-full max-w-2xl" />
        </div>
      </div>

      {/* Results Skeleton */}
      <div className="max-w-[1280px] mx-auto px-6 py-12">
        <Skeleton className="h-6 w-48 mb-8" />
        <div className="space-y-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-lg p-6">
              <Skeleton className="h-6 w-3/4 mb-3" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
