import typography from "@tailwindcss/typography";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#f5f3ff", 100: "#ede9fe", 400: "#a78bfa", 500: "#8b5cf6", 600: "#7c3aed", 700: "#6d28d9" },
        // Greys with a hint of violet in place of the blue-tinted default.
        slate: { 50: "#f7f6fb", 100: "#efedf6", 200: "#e5e2ef", 300: "#d4d0e2", 400: "#a6a1b8", 500: "#6b6680", 600: "#4f4a63", 700: "#3a3452", 800: "#251f3b", 900: "#16112a", 950: "#0a0716" },
      },
      // The device's own typeface: San Francisco on Apple, Roboto on Android.
      fontFamily: { sans: ["-apple-system", "BlinkMacSystemFont", "SF Pro Text", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"] },
      borderRadius: { xl: "0.875rem", "2xl": "1.25rem", "3xl": "1.75rem" },
      boxShadow: {
        card: "0 1px 2px rgb(0 0 0 / 0.04), 0 8px 24px -12px rgb(0 0 0 / 0.12)",
        float: "0 2px 6px rgb(0 0 0 / 0.06), 0 18px 44px -18px rgb(109 40 217 / 0.45)",
        glow: "0 8px 24px -8px rgb(147 51 234 / 0.6)",
      },
      backgroundImage: { brand: "linear-gradient(120deg, #7c3aed, #a21caf 55%, #db2777)" },
      keyframes: { rise: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } } },
      animation: { rise: "rise 0.35s ease-out both" },
    },
  },
  plugins: [typography],
};
