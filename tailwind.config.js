module.exports = {
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-open-sans)", "sans-serif"], // add Open Sans
      },
    },
  },
   corePlugins: {
    preflight: true,
  },
  experimental: {
    optimizeUniversalDefaults: true,
  },
};



// /** @type {import('tailwindcss').Config} */
// module.exports = {
//   content: [
//     "./pages/**/*.{js,ts,jsx,tsx}",
//     "./components/**/*.{js,ts,jsx,tsx}",
//     "./app/**/*.{js,ts,jsx,tsx}", // if using Next.js app router
//   ],
//   theme: {
//     extend: {
//       colors: {
//         brand: {
//           DEFAULT: "#2563eb", // primary blue
//           light: "#3b82f6",
//           dark: "#1e40af",
//         },
//         accent: {
//           DEFAULT: "#f97316", // orange
//           light: "#fb923c",
//           dark: "#c2410c",
//         },
//         neutral: {
//           50: "#fafafa",
//           100: "#f4f4f5",
//           200: "#e4e4e7",
//           300: "#d4d4d8",
//           400: "#a1a1aa",
//           500: "#71717a",
//           600: "#52525b",
//           700: "#3f3f46",
//           800: "#27272a",
//           900: "#18181b",
//         },
//       },
//       fontFamily: {
//         sans: ["Poppins", "ui-sans-serif", "system-ui"],
//         heading: ["Inter", "ui-sans-serif", "system-ui"],
//         mono: ["Fira Code", "ui-monospace", "monospace"],
//       },
//       spacing: {
//         18: "4.5rem",
//         22: "5.5rem",
//         30: "7.5rem",
//       },
//       boxShadow: {
//         card: "0 4px 12px rgba(0,0,0,0.05)",
//         soft: "0 2px 8px rgba(0,0,0,0.08)",
//         strong: "0 6px 16px rgba(0,0,0,0.15)",
//       },
//       borderRadius: {
//         xl: "1rem",
//         "2xl": "1.5rem",
//       },
//     },
//   },
//   plugins: [],
// };
