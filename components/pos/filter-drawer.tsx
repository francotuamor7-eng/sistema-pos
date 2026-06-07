"use client"

import { useEffect, useState } from "react"
import { X } from "lucide-react"
import {
  CATEGORIAS,
  COLORES,
  FAMILIAS,
  MARCAS,
  PROVEEDORES,
  type Filters,
} from "@/lib/pos-data"
const EMPTY_FILTERS: Filters = { modColor: "", familiaArticulo: "", marca: "" };
type Props = {
  open: boolean
  onClose: () => void
  filters: Filters
  onApply: (f: Filters) => void
}

export function FilterDrawer({ open, onClose, filters, onApply }: Props) {
  const [local, setLocal] = useState<Filters>(filters)
  const [mounted, setMounted] = useState(open)

  useEffect(() => {
    if (open) {
      setMounted(true)
      setLocal(filters)
    }
  }, [open, filters])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open) onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!mounted && !open) return null

  function update<K extends keyof Filters>(key: K, value: Filters[K]) {
    setLocal((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div
      className="absolute inset-0 z-20"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-drawer-title"
    >
      {/* Scrim with soft blur for consistency with the registration modal */}
      <button
        type="button"
        aria-label="Cerrar filtros"
        onClick={onClose}
        className={`absolute inset-0 bg-foreground/15 backdrop-blur-[2px] transition-opacity duration-200 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Drawer — anchored inside the window, with rounded left edge */}
      <aside
        className={`absolute right-0 top-0 flex h-full w-[400px] max-w-[90vw] flex-col border-l border-border bg-[color:var(--color-surface-hex)] ${
          open ? "drawer-enter" : "drawer-exit"
        }`}
        onAnimationEnd={() => {
          if (!open) setMounted(false)
        }}
      >
        {/* Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-6">
          <h2 id="filter-drawer-title" className="text-lg font-bold tracking-tight text-foreground">
            Filtros Avanzados
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="space-y-4">
            <FilterField label="Mod./Color">
              <TextInput
                placeholder="Ej: 4820 / Azul"
                value={local.modColor ?? ""}
                onChange={(v) => update("modColor", v)}
              />
            </FilterField>

            <FilterField label="Familia / Artículo">
              <SelectInput
                value={local.familiaArticulo ?? ""}
                onChange={(v) => update("familiaArticulo", v)}
                options={FAMILIAS}
                placeholder="Seleccionar familia"
              />
            </FilterField>

            <FilterField label="Marca">
              <SelectInput
                value={local.marca ?? ""}
                onChange={(v) => update("marca", v)}
                options={MARCAS}
                placeholder="Seleccionar marca"
              />
            </FilterField>

            <FilterField label="Descripción">
              <TextInput
                placeholder="Palabras clave"
                value={local.descripcion ??""}
                onChange={(v) => update("descripcion", v)}
              />
            </FilterField>

            <FilterField label="Categoría">
              <SelectInput
                value={local.categoria ??""}
                onChange={(v) => update("categoria", v)}
                options={CATEGORIAS}
                placeholder="Seleccionar categoría"
              />
            </FilterField>

            <FilterField label="Proveedor">
              <SelectInput
                value={local.proveedor ??""}
                onChange={(v) => update("proveedor", v)}
                options={PROVEEDORES}
                placeholder="Seleccionar proveedor"
              />
            </FilterField>

            <FilterField label="Color">
              <SelectInput
                value={local.color ??"" }
                onChange={(v) => update("color", v)}
                options={COLORES}
                placeholder="Seleccionar color"
              />
            </FilterField>
          </div>
        </div>

        {/* Footer */}
        <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-border bg-[color:var(--color-surface-hex)] px-6 py-4">
          <button
            type="button"
            onClick={() => setLocal(EMPTY_FILTERS)}
            className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-[color:var(--color-surface-hex)] text-[13px] font-semibold text-foreground transition-colors hover:bg-background focus:outline-none focus:ring-[3px] focus:ring-primary/20"
          >
            Limpiar
          </button>
          <button
            type="button"
            onClick={() => onApply(local)}
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary text-[13px] font-semibold text-primary-foreground transition-all hover:brightness-110 focus:outline-none focus:ring-[3px] focus:ring-primary/30"
          >
            Aplicar
          </button>
        </div>
      </aside>
    </div>
  )
}

function FilterField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="micro-label mb-1.5 block">{label}</span>
      {children}
    </label>
  )
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-11 w-full rounded-full border border-border bg-[color:var(--color-surface-hex)] px-4 text-[14px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/15"
    />
  )
}

function SelectInput({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  options: readonly string[]
  placeholder?: string
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-11 w-full appearance-none rounded-full border border-border bg-[color:var(--color-surface-hex)] pl-4 pr-10 text-[14px] focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/15 ${
          value ? "text-foreground" : "text-muted-foreground"
        }`}
      >
        <option value="">{placeholder ?? "Seleccionar"}</option>
        {options.map((o) => (
          <option key={o} value={o} className="text-foreground">
            {o}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        className="pointer-events-none absolute right-4 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground"
      >
        <path d="M2 4.5L6 8.5L10 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  )
}
