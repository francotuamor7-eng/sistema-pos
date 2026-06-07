"use client"

import { useState, useEffect, useRef } from "react"
import { ProductList } from "./product-list"
import { formatPrice, INITIAL_PRODUCTS, type Product } from "@/lib/pos-data"
import { Hash, ShoppingBag, Trash2, X, Plus, Minus, Info } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card } from "@/components/ui/card"
import { RegistrationForm } from "./registration-form"

interface CartItem {
  product: Product
  quantity: number
  ivaAmount: number
  subtotal: number
  total: number
  priceUsed: number // Para auditoría: qué precio se cobró
}

export default function SalesView() {
  // --- ESTADOS PRINCIPALES ---
  const [cart, setCart] = useState<CartItem[]>([])
  const [salesCode, setSalesCode] = useState("")
  const [quantity, setQuantity] = useState("")
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null)
  const [products, setProducts] = useState(INITIAL_PRODUCTS)
  const [priceTier, setPriceTier] = useState<1 | 2 | 3>(1)
  
  // Modales e Inventario
  const [isInventoryOpen, setIsInventoryOpen] = useState(false)
  const [inventorySearch, setInventorySearch] = useState("")
  const [isNewProductOpen, setIsNewProductOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  // Refs para control de foco
  const inputRef = useRef<HTMLInputElement>(null)
  const quantityRef = useRef<HTMLInputElement>(null)
  const lastEnterPress = useRef<number>(0)
  const [lastEnterTime, setLastEnterTime] = useState(0)

  // --- LÓGICA DE PRECIOS DINÁMICOS ---
  const getSelectedPrice = (product: Product) => {
    if (priceTier === 2) return product.precio2 || product.precio1
    if (priceTier === 3) return product.precio3 || product.precio1
    return product.precio1
  }

  // --- MANEJO DE TECLAS GLOBALES (F1-F3, ESC, ENTER) ---
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Cambio de Precios
      if (e.key === "F1") { e.preventDefault(); setPriceTier(1); }
      if (e.key === "F2") { e.preventDefault(); setPriceTier(2); }
      if (e.key === "F3") { e.preventDefault(); setPriceTier(3); }

      // Escape para cerrar todo
      if (e.key === "Escape") {
        setIsInventoryOpen(false);
        setIsNewProductOpen(false);
        setEditingProduct(null);
      }

      // Lógica de Enter
      if (e.key === "Enter") {
        const now = Date.now()
        const timeDiff = now - lastEnterPress.current
        lastEnterPress.current = now

        // Doble Enter rápido: Abre Inventario
        if (timeDiff < 300 && !isInventoryOpen) {
          setIsInventoryOpen(true)
          return
        }

        // Foco automático si no hay modales
        const anyModalOpen = isInventoryOpen || isNewProductOpen || !!editingProduct
        if (!anyModalOpen && document.activeElement !== inputRef.current && document.activeElement !== quantityRef.current) {
          e.preventDefault()
          inputRef.current?.focus()
        }
      }
    }

    window.addEventListener("keydown", handleGlobalKeyDown)
    return () => window.removeEventListener("keydown", handleGlobalKeyDown)
  }, [isInventoryOpen, isNewProductOpen, editingProduct])

  // Foco automático al cerrar modales
  useEffect(() => {
    const anyModalOpen = isInventoryOpen || isNewProductOpen || !!editingProduct
    if (!anyModalOpen) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isInventoryOpen, isNewProductOpen, editingProduct])

  // --- HANDLERS DE VENTA ---
  const handleScan = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      const code = salesCode.toUpperCase().trim()
      if (!code) return

      const product = products.find(p => p.codigo === code)
      if (product) {
        setScannedProduct(product)
        setTimeout(() => {
          quantityRef.current?.focus()
          quantityRef.current?.select()
        }, 10)
      } else {
        // Opcional: Sonido de error o notificación
      }
    }
  }

  const addToCart = (product: Product, q: string) => {
    const finalQty = q.trim() === "" ? 1 : Number(q)
    if (isNaN(finalQty)) return

    const price = getSelectedPrice(product)
    const iva = price * 0.1
    const subtotal = price * finalQty
    const total = subtotal + (iva * finalQty)

    const newItem: CartItem = {
      product,
      quantity: finalQty,
      ivaAmount: iva * finalQty,
      subtotal,
      total,
      priceUsed: price
    }

    setCart([newItem, ...cart]) // Agregamos al inicio de la lista
    
    // Reset para nueva entrada
    setSalesCode("")
    setQuantity("")
    setScannedProduct(null)
    inputRef.current?.focus()
  }

  const removeItem = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index))
  }

  const handleSaveProduct = (data: Product) => {
    if (editingProduct) {
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? data : p));
      if (scannedProduct?.id === editingProduct.id) {
        setScannedProduct(data);
      }
    } else {
      setProducts(prev => [data, ...prev]);
    }
    setIsNewProductOpen(false);
    setEditingProduct(null);
  };
  // --- HASTA AQUÍ ---

  const totalVenta = cart.reduce((acc, item) => acc + item.total, 0)

  return (
    <div className="flex flex-col h-screen bg-background text-foreground transition-colors duration-300">
      {/* 1. HEADER */}
      <header className="h-16 border-b border-border bg-card flex items-center px-12 justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20">
            <ShoppingBag className="w-5 h-5 text-white" />
          </div>
          <span className="font-black text-xl uppercase tracking-tighter italic">POS Pharmacy v2</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
            <span>Online</span>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        </div>
      </header>

      {/* 2. MAIN CONTENT */}
      <div className="flex-1 flex flex-col gap-6 p-8 px-12 overflow-hidden">
        
        <div className="grid grid-cols-12 gap-6">
          {/* PANEL IZQUIERDO: Inputs */}
          <div className="col-span-7 space-y-4">
            <Card className="p-8 bg-card border-border shadow-xl rounded-[32px]">
              <div className="space-y-6">
                
                {/* Selector de Precio Tiers */}
                <div className="flex gap-3">
                  {[1, 2, 3].map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setPriceTier(tier as 1 | 2 | 3)}
                      className={`flex-1 group relative p-4 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1 ${
                        priceTier === tier 
                          ? 'border-primary bg-primary/5 shadow-inner' 
                          : 'border-border bg-background hover:border-muted-foreground/30'
                      }`}
                    >
                      <span className={`text-[9px] font-black uppercase tracking-widest ${priceTier === tier ? 'text-primary' : 'text-muted-foreground'}`}>
                        Precio {tier}
                      </span>
                      <span className={`text-2xl font-black ${priceTier === tier ? 'text-foreground' : 'text-muted-foreground/50'}`}>
                        P{tier}
                      </span>
                      <div className="absolute top-2 right-3 text-[8px] font-bold px-1.5 py-0.5 rounded bg-muted dark:bg-zinc-800 text-muted-foreground">F{tier}</div>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-4 gap-4">
                  {/* Buscador de Código */}
                  <div className="col-span-3 space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Escáner de Barras</label>
                    <div className="relative">
                      <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        ref={inputRef}
                        type="text"
                        value={salesCode}
                        onChange={(e) => setSalesCode(e.target.value)}
                        onKeyDown={handleScan}
                        placeholder="Escanea aquí..."
                        className="h-16 pl-12 bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-2xl text-xl font-mono transition-all"
                      />
                    </div>
                  </div>

                  {/* Cantidad */}
                  <div className="col-span-1 space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-green-600 ml-2">Cantidad</label>
                    <Input
                      ref={quantityRef}
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value.replace(/[^\d]/g, ""))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && scannedProduct) {
                          addToCart(scannedProduct, quantity);
                        }
                      }}
                      placeholder="1"
                      className="h-16 text-center text-2xl font-black bg-background border-2 border-green-500/20 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 rounded-2xl transition-all"
                    />
                  </div>
                </div>

                {/* Visor de Producto Escaneado */}
                <div className={`p-5 rounded-[22px] border-2 border-dashed transition-all ${
                  scannedProduct ? 'bg-zinc-950 dark:bg-black border-primary/40' : 'bg-muted/30 border-border opacity-50'
                }`}>
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-muted dark:bg-zinc-800">
                      <Info className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Producto Detectado</p>
                      <h4 className="text-xl font-bold leading-tight">
                        {scannedProduct ? scannedProduct.descripcion : "Ningún producto seleccionado..."}
                      </h4>
                      {scannedProduct && (
                        <div className="mt-2 flex gap-3 text-[11px] font-bold uppercase text-primary tracking-tighter">
                          <span>Marca: {scannedProduct.marca}</span>
                          <span className="text-muted-foreground">|</span>
                          <span>Stock: {scannedProduct.stock}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* PANEL DERECHO: Total Display */}
          <div className="col-span-5 h-full">
            <Card className="h-full bg-zinc-950 dark:bg-black border-zinc-800 shadow-2xl rounded-[40px] flex flex-col items-center justify-center relative overflow-hidden group transition-transform">
              {/* Efecto de fondo */}
              <div className="absolute top-[-20%] left-[-20%] w-full h-full bg-primary/10 blur-[120px] rounded-full group-hover:bg-primary/20 transition-all" />
              
              <p className="text-xs font-black uppercase tracking-[0.4em] text-zinc-500 mb-6 z-10">
                {scannedProduct ? "Importe Unitario" : "Total a Cobrar"}
              </p>
              
              <div className="flex items-baseline gap-4 z-10">
                <span className="text-6xl font-black text-primary italic">Gs.</span>
                <span className="text-[120px] leading-none font-black text-white tabular-nums tracking-tighter">
                   {formatPrice(scannedProduct ? getSelectedPrice(scannedProduct) : totalVenta).replace("Gs.", "").trim()}
                </span>
              </div>

              <div className="mt-8 px-6 py-2 rounded-full border border-zinc-800 bg-zinc-900/50 backdrop-blur-md z-10">
                <span className="text-xs font-bold text-zinc-400">Presione F4 para Cobrar</span>
              </div>
            </Card>
          </div>
        </div>

        {/* 3. DETALLE DE VENTA - TABLA */}
        <Card className="flex-1 border-border bg-card shadow-2xl rounded-[32px] overflow-hidden flex flex-col">
          <div className="overflow-y-auto flex-1">
            <Table>
              <TableHeader className="bg-muted/50 sticky top-0 z-20">
                <TableRow className="hover:bg-transparent border-b border-border h-12">
                  <TableHead className="w-40 px-8 text-[10px] font-black uppercase text-muted-foreground">Código</TableHead>
                  <TableHead className="w-24 text-[10px] font-black uppercase text-muted-foreground text-center">Cant.</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-muted-foreground">Descripción del Artículo</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-muted-foreground">Precio Un.</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-muted-foreground text-right px-12">Total</TableHead>
                  <TableHead className="w-20"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cart.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-48 text-center text-muted-foreground italic">
                      No hay artículos en la venta actual...
                    </TableCell>
                  </TableRow>
                ) : (
                  cart.map((item, i) => (
                    <TableRow key={i} className="group border-b border-border/50 hover:bg-muted/30">
                      <TableCell className="px-8 font-mono text-xs text-zinc-500 font-bold">{item.product.codigo}</TableCell>
                      <TableCell className="text-center">
                         <span className="bg-zinc-900 text-white dark:bg-white dark:text-black px-3 py-1 rounded-lg font-black text-sm">
                           {item.quantity}
                         </span>
                      </TableCell>
                      <TableCell className="font-bold text-foreground">
                        {item.product.descripcion}
                        <div className="text-[9px] text-muted-foreground font-medium uppercase tracking-tighter">Iva Incl. 10%</div>
                      </TableCell>
                      <TableCell className="text-muted-foreground font-medium">{formatPrice(item.priceUsed)}</TableCell>
                      <TableCell className="text-right px-12 font-black text-primary text-lg">{formatPrice(item.total)}</TableCell>
                      <TableCell>
                        <button 
                          onClick={() => removeItem(i)}
                          className="p-2 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500 transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      {/* --- MODALES Y FLOTANTES --- */}
      {isInventoryOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-lg animate-in fade-in duration-300" onClick={() => setIsInventoryOpen(false)} />
          <div className="relative bg-card w-full max-w-7xl h-[90vh] rounded-[40px] border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <button 
              onClick={() => setIsInventoryOpen(false)}
              className="absolute top-6 right-8 z-[110] p-2 bg-muted hover:bg-muted-foreground/10 rounded-full text-foreground transition-all"
            >
              <X size={24} />
            </button>
            <div className="h-full flex flex-col">
              <ProductList 
                products={products}
                query={inventorySearch}
                onQueryChange={setInventorySearch}
                onNewProduct={() => setIsNewProductOpen(true)}
                onSelectProduct={(prod) => {
                  setSalesCode(prod.codigo)
                  setScannedProduct(prod)
                  setIsInventoryOpen(false)
                  setTimeout(() => quantityRef.current?.focus(), 100)
                }}
                onEditProduct={(prod) => setEditingProduct(prod)}
              />
            </div>
          </div>
        </div>
      )}

      {(isNewProductOpen || !!editingProduct) && (
        <RegistrationForm 
          open={true} 
          onClose={() => { setIsNewProductOpen(false); setEditingProduct(null); }}
          mode={editingProduct ? "edit" : "create"}
          initial={editingProduct}
          onSubmit={handleSaveProduct}
        />
      )}
    </div>
  )
}