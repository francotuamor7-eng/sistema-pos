"use client"

import { useEffect, useState } from "react"
import { Check, X } from "lucide-react"

type Props = {
  message: string
  detail?: string
  onDismiss: () => void
  durationMs?: number
}

export function SuccessToast({ message, detail, onDismiss, durationMs = 4000 }: Props) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const hideTimer = setTimeout(() => setLeaving(true), durationMs - 180)
    const removeTimer = setTimeout(() => onDismiss(), durationMs)
    return () => {
      clearTimeout(hideTimer)
      clearTimeout(removeTimer)
    }
  }, [durationMs, onDismiss])

  return (
    <div
      role="status"
      aria-live="polite"
      className={`absolute bottom-6 right-6 z-50 w-[320px] overflow-hidden rounded-2xl border border-foreground/10 bg-foreground text-[color:var(--color-surface-hex)] app-window-shadow ${
        leaving ? "toast-exit" : "toast-enter"
      }`}
    >
      <div className="flex items-start gap-3 px-4 py-3.5">
        <span
          className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[color:var(--color-success)]"
          aria-hidden="true"
        >
          <Check className="h-3 w-3 text-[color:var(--color-success)]" strokeWidth={2.5} />
        </span>
        <div className="flex-1">
          <p className="text-[14px] font-medium leading-snug">{message}</p>
          {detail && (
            <p className="mt-0.5 font-mono text-[12px] text-[color:var(--color-surface-hex)]/60">
              {detail}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setLeaving(true)
            setTimeout(onDismiss, 160)
          }}
          aria-label="Cerrar notificación"
          className="-mr-1 inline-flex h-6 w-6 shrink-0 items-center justify-center text-[color:var(--color-surface-hex)]/60 transition-colors hover:text-[color:var(--color-surface-hex)]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      {/* Progress underline */}
      <div className="h-0.5 w-full bg-[color:var(--color-surface-hex)]/10">
        <div
          className="h-full bg-[color:var(--color-success)]"
          style={{
            animation: `toast-progress ${durationMs}ms linear forwards`,
          }}
        />
      </div>
      <style>{`
        @keyframes toast-progress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  )
}
