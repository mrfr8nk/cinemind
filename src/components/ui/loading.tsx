import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function Spinner({ className }: { className?: string }) {
  return (
    <div
      className={cn('h-6 w-6 animate-spin rounded-full border-2 border-line border-t-brand', className)}
      role="status"
      aria-label="Loading"
    />
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-surface-2', className)} />
}

export function Center({ children, label }: { children?: ReactNode; label?: string }) {
  return (
    <div className="flex min-h-[30vh] flex-col items-center justify-center gap-3">
      {children ?? (
        <>
          <Spinner />
          {label && <p className="text-sm text-muted">{label}</p>}
        </>
      )}
    </div>
  )
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex min-h-[30vh] flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="text-danger">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-full border border-line px-4 py-2 text-sm text-ink transition-colors hover:border-brand"
        >
          Try again
        </button>
      )}
    </div>
  )
}
