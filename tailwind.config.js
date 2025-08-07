/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.{html,js}"],
  theme: {
    extend: {
      colors: {
        primary: "#1E40AF", // biru gelap
        secondary: "#2563EB", // biru
        dark: "#1E293B", // biru sangat gelap
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./homepage.html"],
  theme: {
    extend: {
      colors: {
        primary: "#5B21B6",
        secondary: "#7C3AED",
        dark: "#1F1B2E",
      },
    },
  },
  plugins: [],
};

// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: "#ee4d2d",
        secondary: "#ff7f50",
        dark: "#1f1f1f",
      },
    },
  },
};

// tailwind.config.js
module.exports = {
  content: ["./homepage.html"],
  theme: {
    extend: {},
  },
  plugins: [],
};

tailwind.config = {
  theme: {
    extend: {
      colors: {
        "neon-green": "#39ff14",
        "dark-gray": "#1a1a1a",
        "medium-gray": "#2d2d2d",
      },
    },
  },
};