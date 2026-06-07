// 1. Listas para los desplegables (Soluciona Imagen 3)
export const CATEGORIAS = ["Bebidas", "Golosinas", "Indumentaria", "Calzado", "Accesorios"];
export const COLORES = ["Rojo", "Azul", "Blanco", "Negro", "Marrón", "Verde"];
export const FAMILIAS = ["Almacén", "Urbano", "Técnico", "Deportivo"];
export const MARCAS = ["Coca-Cola", "Tatacuá", "Nike", "Adidas", "Acme", "Nordika"];
export const PROVEEDORES = ["Distribuidora Central", "Importadora S.A.", "Nordika S.A.", "Acme Corp"];

export type Filters = {
  modColor?: string;
  familiaArticulo?: string;
  marca?: string;
  descripcion?: string;
  categoria?: string;
  proveedor?: string;
  color?: string;
};

// 2. Definición de Producto (Aseguramos que no sean undefined)
export type Product = {
  id: string;
  codigo: string;
  articulo: string;
  familia: string;
  // modelo: string;
  descripcion: string;
  precio1: number;
  precio2: number; // Asegúrate que se llame así
  precio3: number; // Agrega esta línea
  stock: number;
  categoria: string;
  marca: string;
  modColor: string;
  color: string;
  proveedor: string;
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "1",
    codigo: "1010",
    articulo: "Gaseosa",
    familia: "Almacén",
    descripcion: "Gaseosa Coca-Cola 500ml",
    precio1: 5000,
    precio2: 4800,     // <--- Asegúrate que diga precio2
    precio3: 4500,     // <--- Cambia precio3 por precio3
    stock: 24,
    categoria: "Bebidas",
    marca: "Coca-Cola",
    modColor: "Rojo",
    color: "Rojo",
    proveedor: "Distribuidora Central",
    // modelo: ""
  },
  // Repite lo mismo para los demás productos de la lista...
];

export function formatPrice(price: number) {
  return new Intl.NumberFormat("es-PY", {
    style: "decimal",
    minimumFractionDigits: 0,
  }).format(price);
}