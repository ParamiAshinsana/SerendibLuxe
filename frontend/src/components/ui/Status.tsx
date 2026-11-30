import { LoaderCircle } from 'lucide-react'
import type { ReactNode } from 'react'

export function PageSpinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-emerald-100/80">
      <LoaderCircle className="h-8 w-8 animate-spin text-gold-400" aria-hidden />
      <p>{label}</p>
    </div>
  )
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl border border-red-400/30 bg-red-950/40 px-5 py-4 text-sm text-red-100">
      <p>{message}</p>
      {onRetry ? (
        <button type="button" className="mt-3 text-gold-400 underline-offset-4 hover:underline" onClick={onRetry}>
          Try again
        </button>
      ) : null}
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-emerald-700/70 bg-emerald-950/40 px-6 py-12 text-center">
      <h3 className="font-serif text-2xl text-gold-400">{title}</h3>
      {children ? <div className="mt-3 text-sm text-emerald-100/75">{children}</div> : null}
    </div>
  )
}

export function WarningBanner({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-amber-400/30 bg-amber-950/40 px-5 py-4 text-sm text-amber-100">
      {children}
    </div>
  )
}
