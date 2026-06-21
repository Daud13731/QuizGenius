export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`}></div>
}

export function CardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm">
      <Skeleton className="h-8 w-1/3 mb-4" />
      <Skeleton className="h-4 w-full mb-2" />
      <Skeleton className="h-4 w-2/3 mb-4" />
      <Skeleton className="h-10 w-full" />
    </div>
  )
}

export function TableRowSkeleton() {
  return (
    <div className="flex items-center space-x-4 py-4 border-b border-gray-200 dark:border-slate-700">
      <Skeleton className="h-10 w-10 rounded" />
      <Skeleton className="h-4 flex-1" />
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-4 w-16" />
    </div>
  )
}
