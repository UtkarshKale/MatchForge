/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#030712", // Obsidian black
        surface: "#0b0f19",
        "surface-card": "rgba(17, 24, 39, 0.65)",
        "surface-hover": "rgba(31, 41, 55, 0.75)",
        mono: {
          50: "#f9fafb",
          100: "#f3f4f6",
          200: "#e5e7eb",
          300: "#d1d5db",
          400: "#9ca3af",
          500: "#6b7280",
          600: "#4b5563",
          700: "#374151",
          800: "#1f2937",
          900: "#111827",
          950: "#030712",
        },
      },
      boxShadow: {
        'mono-glow': '0 0 25px rgba(255, 255, 255, 0.12)',
        'mono-bright': '0 0 35px rgba(255, 255, 255, 0.25)',
        'card-glow': '0 0 20px rgba(255, 255, 255, 0.05)',
      },
      backgroundImage: {
        'mono-grid': 'linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)',
        'radial-lighting': 'radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.1) 0%, rgba(3, 7, 18, 0) 70%)',
      },
    },
  },
  plugins: [],
};
