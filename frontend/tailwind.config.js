/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        deep: "#0A1720",        // background — deep observatory teal-slate
        panel: "#0F2029",       // card/panel surface
        "panel-raised": "#152B36",
        line: "rgba(210,230,235,0.08)",
        ink: "#E8F1F4",         // primary text
        muted: "#7E97A0",       // secondary text
        signal: "#39D98A",      // LOW risk / active monitoring
        caution: "#F2B441",     // MODERATE risk
        alert: "#FF6A5C",       // HIGH risk
        critical: "#FF3B5C",    // CRITICAL risk
        cyan: "#4FD2E8",        // data highlight / sensor accent
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        topo: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.045) 1px, transparent 0)",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(79,210,232,0.15), 0 8px 30px rgba(0,0,0,0.35)",
      },
    },
  },
  plugins: [],
}
