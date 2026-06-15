/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Near-black situation-room surfaces with a slate tint.
        base: {
          DEFAULT: "#0a0c10",
          50: "#0d1015",
          100: "#11151b",
          200: "#161b23",
          300: "#1c222c",
          400: "#232a36",
        },
        panel: {
          DEFAULT: "#11151b",
          raised: "#161b23",
        },
        hairline: "rgba(148, 163, 184, 0.12)",
        // Single accent: signal-amber.
        signal: {
          DEFAULT: "#E0A338",
          soft: "rgba(224, 163, 56, 0.14)",
          ring: "rgba(224, 163, 56, 0.35)",
          dim: "#b6822a",
        },
        live: {
          DEFAULT: "#ef4444",
          soft: "rgba(239, 68, 68, 0.16)",
        },
        ink: {
          DEFAULT: "#e6e9ef",
          muted: "#9aa3b2",
          faint: "#6b7280",
        },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', "Georgia", "serif"],
        sans: ['"DM Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(rgba(148,163,184,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.04) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "32px 32px",
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.02) inset, 0 8px 30px -12px rgba(0,0,0,0.6)",
        pop: "0 20px 60px -20px rgba(0,0,0,0.8)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-in": {
          from: { transform: "translateX(16px)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        pulse_live: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.45" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.15s ease-out",
        "slide-in": "slide-in 0.2s ease-out",
        "pulse-live": "pulse_live 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
