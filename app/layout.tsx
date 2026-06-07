import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProvider } from "@/components/theme-provider" // Importamos tu proveedor
import "./globals.css"

// Configuración de fuentes (se mantiene igual)
const sans = Inter({
  subsets: ["latin"],
  variable: "--font-satoshi",
  display: "swap",
})

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Inventario — Registro POS",
  description:
    "Interfaz estructural y minimalista para gestión de inventario y registro de productos en punto de venta.",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // Añadimos suppressHydrationWarning porque next-themes modificará la clase del html
    <html 
      lang="es" 
      className={`${sans.variable} ${mono.variable}`} 
      suppressHydrationWarning
    >
      <body className="font-sans antialiased bg-background text-foreground transition-colors duration-300">
        <ThemeProvider
          attribute="class"    // Esto es vital: le dice que use la clase .dark de Tailwind
          defaultTheme="system" // Por defecto usa el del Windows/Mac del usuario
          enableSystem         // Permite cambiar automáticamente si el PC cambia a oscuro
          disableTransitionOnChange // Evita glitches visuales al cambiar rápido de tema
        >
          {children}
        </ThemeProvider>
        
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}