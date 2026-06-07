"use client"

import { Box, Users, Receipt, BarChart3, Settings } from "lucide-react"

export function TopBar({ totalProducts }: { totalProducts: number }) {
  return (
    <header className="border-b border-border bg-surface">
      <div className="flex h-14 items-center justify-between px-6">
        <div className="flex items-center gap-8">
          {/* Wordmark */}
          <a
            href="#"
            className="flex items-center gap-2 text-foreground"
            aria-label="Inicio"
          >
            <span
              className="inline-flex h-6 w-6 items-center justify-center border border-foreground bg-foreground text-[color:var(--color-surface-hex)]"
              aria-hidden="true"
            >
              <span className="font-mono text-[11px] font-bold leading-none">◆</span>
            </span>
            <span className="font-mono text-[13px] font-semibold tracking-[0.1em]">
              NODO / POS
            </span>
          </a>

          <nav aria-label="Secciones principales">
            <ul className="flex items-center gap-1">
              <NavItem icon={<Box className="h-3.5 w-3.5" />} label="Inventario" active />
              <NavItem icon={<Receipt className="h-3.5 w-3.5" />} label="Ventas" />
              <NavItem icon={<Users className="h-3.5 w-3.5" />} label="Clientes" />
              <NavItem icon={<BarChart3 className="h-3.5 w-3.5" />} label="Reportes" />
            </ul>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-6 md:flex">
            <MetricPill label="SKUs activos" value={totalProducts.toString().padStart(4, "0")} />
            <MetricPill label="Turno" value="T-03 · Clara M." mono={false} />
          </div>
          <button
            type="button"
            aria-label="Configuración"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2">
            <span
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-[color:var(--color-surface-hex)]"
              aria-hidden="true"
            >
              <span className="text-[11px] font-semibold">CM</span>
            </span>
          </div>
        </div>
      </div>

      {/* Secondary context row */}
      <div className="flex items-center justify-between border-t border-border px-6 py-2.5">
        <div className="flex items-center gap-3">
          <span className="micro-label">Inventario</span>
          <span className="text-border" aria-hidden="true">
            /
          </span>
          <span className="text-[13px] font-medium text-foreground">Productos</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-[11px] text-muted-foreground">
            sucursal_03 · sincronizado hace 12s
          </span>
          <span
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[color:var(--color-success)]"
            aria-label="Conectado"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--color-success)]" />
            LIVE
          </span>
        </div>
      </div>
    </header>
  )
}

function NavItem({
  icon,
  label,
  active,
}: {
  icon: React.ReactNode
  label: string
  active?: boolean
}) {
  return (
    <li>
      <a
        href="#"
        className={`inline-flex h-8 items-center gap-1.5 rounded-[2px] px-2.5 text-[13px] font-medium transition-colors ${
          active
            ? "bg-background text-foreground"
            : "text-muted-foreground hover:bg-background hover:text-foreground"
        }`}
        aria-current={active ? "page" : undefined}
      >
        {icon}
        {label}
      </a>
    </li>
  )
}

function MetricPill({
  label,
  value,
  mono = true,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex flex-col items-start">
      <span className="micro-label">{label}</span>
      <span
        className={`text-[13px] text-foreground ${mono ? "font-mono tabular-nums" : "font-medium"}`}
      >
        {value}
      </span>
    </div>
  )
}
