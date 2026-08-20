module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
        colors: {
        "med-blue": "#0F6FFF",
        "med-light-blue": "#EBF2FF",
        "med-dark": "#1A1A1A",
        "med-gray": "#6B7280",
      }
    },
  },
  plugins: [],
};