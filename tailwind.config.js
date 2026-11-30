import typography from "@tailwindcss/typography";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#f5f3ff", 100: "#ede9fe", 400: "#a78bfa", 500: "#8b5cf6", 600: "#7c3aed", 700: "#6d28d9" },
        // True neutrals; the violet accent is the only colour (see design.md).
        slate: { 50: "#f7f7f8", 100: "#efeff1", 200: "#e4e4e7", 300: "#d4d4d8", 400: "#a1a1aa", 500: "#68686f", 600: "#515158", 700: "#3a3a40", 800: "#29292e", 900: "#18181b", 950: "#0b0b0d" },
      },
      // The device's own typeface: San Francisco on Apple, Roboto on Android.
      fontFamily: { sans: ["-apple-system", "BlinkMacSystemFont", "SF Pro Text", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"] },
      borderRadius: { xl: "0.875rem", "2xl": "1.25rem", "3xl": "1.75rem" },
      boxShadow: {
        card: "0 1px 2px rgb(0 0 0 / 0.04), 0 8px 24px -12px rgb(0 0 0 / 0.12)",
        float: "0 2px 6px rgb(0 0 0 / 0.06), 0 18px 40px -18px rgb(0 0 0 / 0.3)",
      },
      keyframes: { rise: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } } },
      animation: { rise: "rise 0.35s ease-out both" },
    },
  },
  plugins: [typography],
};
