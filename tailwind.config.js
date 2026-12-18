module.exports = {
  darkMode: "class",
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        red: { DEFAULT: "#C81E1E", deep: "#991515", glow: "#C81E1E" },
        signal: { DEFAULT: "#C81E1E", deep: "#991515" },
        cobalt: { DEFAULT: "#1D2EE5", deep: "#131FA6" },
        ink: "#111111",
        bone: "#EDEBE6",
        carbon: "#0F0F0E",
        line: "#D6D3CB",
        mist: "#EAE8E2",
        paper: "#F4F3EF",
        muted: "#5A5852",
      },
    },
  },
};
