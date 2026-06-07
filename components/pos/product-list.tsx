"use client"

import React from "react"
import { Search, Filter, Plus, Edit2, Package, MoreVertical, ChevronRight } from "lucide-react"
import { formatPrice, type Product } from "@/lib/pos-data"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface ProductListProps {
  products: Product[]
  query: string
  onQueryChange: (v: string) => void
  onNewProduct: () => void
  onSelectProduct: (p: Product) => void
  onEditProduct: (p: Product) => void
}

export function ProductList({
  products,
  query,
  onQueryChange,
  onNewProduct,
  onSelectProduct,
  onEditProduct
}: ProductListProps) {
  
  // Filtro básico para la búsqueda
  const filteredProducts = products.filter(p => 
    p.descripcion.toLowerCase().includes(query.toLowerCase()) ||
    p.codigo.toLowerCase().includes(query.toLowerCase()) ||
    p.marca.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="flex flex-col h-full bg-card text-card-foreground">
      {/* 1. BARRA DE HERRAMIENTAS - Adaptable */}
      <div className="p-6 border-b border-border bg-card/50 backdrop-blur-md">
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Buscar por código, descripción, marca o proveedor..."
              className="pl-10 bg-muted/50 border-border text-foreground placeholder:text-muted-foreground focus:ring-primary h-11"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" className="border-border hover:bg-muted text-foreground">
              <Filter className="w-4 h-4 mr-2" />
              Filtros
            </Button>
            <Button onClick={onNewProduct} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Producto
            </Button>
          </div>
        </div>
        
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Mostrando <span className="font-bold text-foreground">{filteredProducts.length}</span> productos
          </p>
        </div>
      </div>

      {/* 2. TABLA DE INVENTARIO - Full Dark Mode Support */}
      <div className="flex-1 overflow-auto bg-card">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0 z-20">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="w-[120px] text-muted-foreground font-bold uppercase text-[10px] tracking-wider">Código</TableHead>
              <TableHead className="text-muted-foreground font-bold uppercase text-[10px] tracking-wider">Descripción</TableHead>
              <TableHead className="text-muted-foreground font-bold uppercase text-[10px] tracking-wider">Categoría</TableHead>
              <TableHead className="text-muted-foreground font-bold uppercase text-[10px] tracking-wider">Marca</TableHead>
              <TableHead className="text-right text-muted-foreground font-bold uppercase text-[10px] tracking-wider">Precio</TableHead>
              <TableHead className="text-center text-muted-foreground font-bold uppercase text-[10px] tracking-wider">Stock</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-64 text-center">
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <Package className="w-12 h-12 mb-2 opacity-20" />
                    <p className="italic">No se encontraron productos...</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((product) => (
                <TableRow 
                  key={product.id} 
                  className="group border-border hover:bg-muted/30 cursor-pointer transition-colors"
                  onClick={() => onSelectProduct(product)}
                >
                  <TableCell className="font-mono text-[13px] text-primary font-bold">
                    {product.codigo}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-foreground group-hover:text-primary transition-colors">
                        {product.descripcion}
                      </span>
                      <span className="text-[11px] text-muted-foreground uppercase">
                        {product.modColor}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">
                      {product.categoria}
                    </span>
                  </TableCell>
                  <TableCell className="text-foreground/80">
                    {product.marca}
                  </TableCell>
                  <TableCell className="text-right font-black text-foreground tabular-nums">
                    {formatPrice(product.precio1)}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`font-bold px-2 py-1 rounded ${
                      product.stock <= 5 ? 'text-red-500 bg-red-500/10' : 'text-success bg-success/10'
                    }`}>
                      {product.stock.toString().padStart(3, '0')}
                    </span>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => onEditProduct(product)}
                      className="text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}