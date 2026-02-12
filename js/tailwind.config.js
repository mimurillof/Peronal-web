tailwind.config = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary": "#367868",
        "primary-dark": "#1E2A24",
        "primary-border": "#367868",
        "surface-dark": "#151E1A",
        "surface-darker": "#0D1210",
        "surface-mid": "#151E1A",    // Added for compatibility
        "surface-light": "#1E2A24",  // Added for compatibility
        "surface-lighter": "#1B2923", // Added for compatibility
        "tech-border": "#2d3432",
        "tech-text": "#a4b2ae",
        "primary-hover": "#4a9c87",
        "void": "#0D1210",
        "panel": "#1B2923",
        "panel-light": "#23352d",
        "alert": "#8A3030",
        "text-dim": "#a4b2ae",
        "text-bright": "#ffffff",
        "background-dark": "#0D1210",
        "accent-red": "#C23829",
        "accent-cyan": "#00D2D2",
        "text-muted": "#a4b2ae",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(to right, #1E2A24 1px, transparent 1px), linear-gradient(to bottom, #1E2A24 1px, transparent 1px)",
      },
    },
  },
};
