/** @type {import('tailwindcss').Config} */
export default {
  // Habilitamos modo oscuro por clase
    darkMode: 'class',
    
  // Corregimos las rutas para Next.js
    content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
    ],

    theme: {
    extend: {
        colors: {
        primary: {
            DEFAULT: '#0052ff',
            hover: '#0041cc',
            foreground: '#ffffff',
        },
        // Sincronizamos con los colores de globals.css
        zinc: {
            950: '#09090b',
            900: '#18181b',
            800: '#27272a',
        }
        },
        animation: {
        "modal-card-enter": "modal-card-in 220ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "modal-scrim-enter": "modal-scrim-in 180ms ease-out forwards",
        },
    },
    },
    plugins: [require("tailwindcss-animate")],
}