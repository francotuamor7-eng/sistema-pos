"use client"

import React, { useEffect, useMemo, useState } from "react"
import { X, RefreshCw, Plus, Percent } from "lucide-react"
import {
  CATEGORIAS,
  COLORES,
  FAMILIAS,
  MARCAS,
  PROVEEDORES,
  type Product,
} from "@/lib/pos-data"

type Mode = "create" | "edit"

interface Props {
  open: boolean
  mode: Mode
  initial?: Product | null
  onClose: () => void
  onSubmit: (p: Product) => void
}

interface FormState {
  codigo: string
  descripcion: string
  modColor: string
  color: string
  familia: string
  articulo: string
  marca: string
  categoria: string
  proveedor: string
  stock: string
  precio1: string
  precio2: string
  precio3: string
  iva: string
}

const EMPTY_FORM: FormState = {
  codigo: "",
  descripcion: "",
  modColor: "",
  color: "",
  familia: "",
  articulo: "",
  marca: "",
  categoria: "",
  proveedor: "",
  stock: "0",
  precio1: "",
  precio2: "",
  precio3: "",
  iva: "10"
}

export function RegistrationForm({ open, mode, initial, onClose, onSubmit }: Props) {
  // --- ESTADOS DE LISTAS DINÁMICAS (Ahora incluyen Categoría) ---
  const [marcas, setMarcas] = useState<string[]>([...MARCAS])
  const [familias, setFamilias] = useState<string[]>([...FAMILIAS])
  const [colores, setColores] = useState<string[]>([...COLORES])
  const [proveedores, setProveedores] = useState<string[]>([...PROVEEDORES])
  const [categorias, setCategorias] = useState<string[]>([...CATEGORIAS]) // Categoría dinámica

  // --- ESTADOS DEL FORMULARIO ---
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})

  // --- ESTADOS PARA SUB-MODALES (Nivel Z-1000) ---
  const [activeModal, setActiveModal] = useState<"marca" | "familia" | "color" | "proveedor" | "categoria" | null>(null)
  const [modalValue, setModalValue] = useState("")

  useEffect(() => {
    if (!open) return
    if (mode === "edit" && initial) {
      setForm({
        ...initial,
        stock: String(initial.stock),
        precio1: String(initial.precio1),
        precio2: String(initial.precio2),
        precio3: String(initial.precio3),
        iva: "10" 
      } as any)
    } else {
      setForm({ ...EMPTY_FORM, codigo: `SKU-${Math.floor(1000 + Math.random() * 9000)}` })
    }
    setErrors({})
  }, [open, mode, initial])

  const title = useMemo(() => (mode === "edit" ? "Editar Producto" : "Registrar Producto"), [mode])

  if (!open) return null

  const setField = (key: keyof FormState, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors(e => ({ ...e, [key]: undefined }))
  }

  const handleQuickSave = () => {
    const val = modalValue.trim()
    if (!val) return
    
    // Lógica dinámica para añadir y seleccionar automáticamente
    if (activeModal === "marca") { setMarcas(p => [...p, val]); setField("marca", val) }
    else if (activeModal === "familia") { setFamilias(p => [...p, val]); setField("familia", val) }
    else if (activeModal === "color") { setColores(p => [...p, val]); setField("color", val) }
    else if (activeModal === "proveedor") { setProveedores(p => [...p, val]); setField("proveedor", val) }
    else if (activeModal === "categoria") { setCategorias(p => [...p, val]); setField("categoria", val) } // Categoría añadida
    
    setModalValue("")
    setActiveModal(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      id: initial?.id ?? `p-${Date.now()}`,
      ...form,
      stock: Number(form.stock),
      precio1: Number(form.precio1),
      precio2: Number(form.precio2),
      precio3: Number(form.precio3),
    } as Product)
  }

  return (
    <>
      {/* OVERLAY PRINCIPAL (Z-999) */}
      <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 md:p-6 overflow-y-auto bg-zinc-950/60 backdrop-blur-sm transition-all duration-300">
        
        <div className="absolute inset-0" onClick={onClose} />

        <div className="relative w-full max-w-6xl rounded-[32px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
          
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 px-8 py-5 bg-zinc-50/50 dark:bg-zinc-900/20">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">POS Inventory</p>
              <h1 className="text-xl font-bold">{title}</h1>
            </div>
            <button type="button" onClick={onClose} className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-8 py-6">
              
              <div className="space-y-4">
                <SectionLabel title="Identificación" />
                <Field label="Código SKU" required error={errors.codigo}>
                  <div className="relative group">
                    <Input value={form.codigo} onChange={(v) => setField("codigo", v.toUpperCase())} placeholder="SKU-000" />
                    <button type="button" onClick={() => setField("codigo", `SKU-${Math.floor(1000+Math.random()*9000)}`)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-blue-600 transition-colors">
                      <RefreshCw size={14} />
                    </button>
                  </div>
                </Field>
                <Field label="Artículo" required>
                  <Input value={form.articulo} onChange={(v) => setField("articulo", v)} placeholder="Nombre del producto" />
                </Field>
                <Field label="Descripción">
                  <textarea 
                    className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-4 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none min-h-[100px] transition-all"
                    value={form.descripcion}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setField("descripcion", e.target.value)}
                    placeholder="Detalles técnicos..."
                  />
                </Field>
              </div>

              <div className="space-y-4">
                <SectionLabel title="Clasificación" />
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Modelo"><Input value={form.modColor} onChange={(v) => setField("modColor", v)} placeholder="Ref." /></Field>
                  <Field label="Color" required><Select value={form.color} options={colores} onChange={(v) => setField("color", v)} onAddNew={() => setActiveModal("color")} /></Field>
                </div>
                <Field label="Familia" required><Select value={form.familia} options={familias} onChange={(v) => setField("familia", v)} onAddNew={() => setActiveModal("familia")} /></Field>
                <Field label="Marca" required><Select value={form.marca} options={marcas} onChange={(v) => setField("marca", v)} onAddNew={() => setActiveModal("marca")} /></Field>
                <Field label="Categoría" required>
                  <Select value={form.categoria} options={categorias} onChange={(v) => setField("categoria", v)} onAddNew={() => setActiveModal("categoria")} />
                </Field>
              </div>

              <div className="space-y-4">
                <SectionLabel title="Comercial y Stock" />
                <Field label="Proveedor" required><Select value={form.proveedor} options={proveedores} onChange={(v) => setField("proveedor", v)} onAddNew={() => setActiveModal("proveedor")} /></Field>
                
                <div className="rounded-3xl bg-zinc-50 dark:bg-zinc-900/40 p-5 space-y-4 border border-zinc-100 dark:border-zinc-800">
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Precio Minorista"><PriceInput color="blue" value={form.precio1} onChange={(v) => setField("precio1", v)} /></Field>
                    <Field label="Precio Oferta"><PriceInput color="emerald" value={form.precio2} onChange={(v) => setField("precio2", v)} /></Field>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Precio Mayorista"><PriceInput color="amber" value={form.precio3} onChange={(v) => setField("precio3", v)} /></Field>
                    <Field label="IVA %">
                      <div className="relative">
                        <Input type="number" value={form.iva} onChange={(v) => setField("iva", v)} placeholder="10" />
                        <Percent size={12} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                      </div>
                    </Field>
                  </div>
                </div>

                <Field label="Stock Inicial">
                  <Input type="number" value={form.stock} onChange={(v) => setField("stock", v)} placeholder="0" />
                </Field>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/20 px-8 py-5">
              <button type="button" onClick={onClose} className="rounded-full px-6 py-2.5 text-sm font-bold text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all">Cancelar</button>
              <button type="submit" className="rounded-full bg-blue-600 px-10 py-2.5 text-sm font-bold text-white hover:bg-blue-700 shadow-lg shadow-blue-600/20 active:scale-95 transition-all">
                {mode === "edit" ? "Guardar Cambios" : "Confirmar Registro"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* SUB-MODAL PARA AÑADIR NUEVO (Z-1000) */}
      {activeModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md" onClick={() => setActiveModal(null)} />
          <div className="relative w-full max-w-sm rounded-[32px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-6 text-center uppercase tracking-widest">Nuevo {activeModal}</h3>
            <div className="space-y-4">
              <Field label="Nombre">
                <Input 
                  autoFocus 
                  value={modalValue} 
                  onChange={(v) => setModalValue(v)} 
                  placeholder="Escriba aquí..." 
                  onKeyDown={(e) => e.key === 'Enter' && handleQuickSave()} 
                />
              </Field>
            </div>
            <div className="mt-8 flex gap-3">
              <button type="button" onClick={() => setActiveModal(null)} className="flex-1 rounded-full py-3 text-sm font-bold text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800">Cancelar</button>
              <button type="button" onClick={handleQuickSave} className="flex-1 rounded-full bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 transition-all">Guardar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// --- COMPONENTES AUXILIARES ---

function SectionLabel({ title }: { title: string }) {
  return <h3 className="text-[11px] font-black uppercase text-zinc-400 dark:text-zinc-500 tracking-[0.15em] mb-2">{title}</h3>
}

function Field({ label, children, required, error }: { label: string, children: React.ReactNode, required?: boolean, error?: string }) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 ml-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <span className="text-[10px] text-red-500 font-bold ml-1">{error}</span>}
    </div>
  )
}

function Input({ value, onChange, placeholder, type = "text", autoFocus, onKeyDown }: {
  value: string, onChange: (v: string) => void, placeholder?: string, type?: string, autoFocus?: boolean, onKeyDown?: (e: React.KeyboardEvent) => void
}) {
  return (
    <input
      autoFocus={autoFocus}
      type={type}
      value={value}
      onKeyDown={onKeyDown}
      onFocus={(e) => e.target.select()}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-11 w-full rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-5 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-4 focus:ring-blue-600/10 outline-none transition-all"
    />
  )
}

function Select({ value, options, onChange, onAddNew }: { value: string, options: string[], onChange: (v: string) => void, onAddNew?: () => void }) {
  return (
    <div className="relative group">
      <select
        value={value}
        onChange={(e) => {
          if (e.target.value === "ADD_NEW") {
            onAddNew?.();
          } else {
            onChange(e.target.value);
          }
        }}
        className="h-11 w-full appearance-none rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 pl-5 pr-10 text-sm text-zinc-900 dark:text-zinc-100 focus:border-blue-600 outline-none transition-all cursor-pointer shadow-sm"
      >
        <option value="" disabled className="dark:bg-zinc-900 text-zinc-500">Seleccionar...</option>
        {options.map((o) => <option key={o} value={o} className="dark:bg-zinc-900">{o}</option>)}
        {onAddNew && (
          <option value="ADD_NEW" className="text-blue-600 dark:text-blue-400 font-bold italic dark:bg-zinc-900">
            + Añadir nuevo...
          </option>
        )}
      </select>
      <Plus className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-hover:text-blue-600 transition-colors" />
    </div>
  )
}

function PriceInput({ value, onChange, color }: { value: string, onChange: (v: string) => void, color: 'blue' | 'emerald' | 'amber' }) {
  const colorMap = {
    blue: "text-blue-600 border-blue-200 focus:border-blue-500 focus:ring-blue-500/10",
    emerald: "text-emerald-600 border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500/10",
    amber: "text-amber-600 border-amber-200 focus:border-amber-500 focus:ring-amber-500/10"
  }

  return (
    <div className="relative">
      <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase tracking-tighter opacity-50`}>Gs.</span>
      <input
        type="text"
        value={value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, ""))}
        className={`h-11 w-full rounded-2xl border-2 bg-white dark:bg-zinc-950 pl-10 pr-4 text-right font-mono text-sm font-bold outline-none transition-all ${colorMap[color]}`}
        placeholder="0"
      />
    </div>
  )
}