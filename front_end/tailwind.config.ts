/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },  
    extend: {
      colors: {
        /* Report Card theme: navy ink on warm paper, a red pen for notes,
           a highlighter for emphasis. */
        background: "hsl(42 56% 96%)",       /* paper  #FBF8F1 */
        foreground: "hsl(216 41% 18%)",      /* ink    #1B2A41 */

        /* Surfaces */
        card: {
          DEFAULT: "hsl(0 0% 100%)",
          foreground: "hsl(216 41% 18%)",
        },
        popover: {
          DEFAULT: "hsl(0 0% 100%)",
          foreground: "hsl(216 41% 18%)",
        },

        /* Brand */
        primary: {
          DEFAULT: "hsl(216 41% 18%)",       /* ink */
          foreground: "hsl(42 56% 96%)",
        },
        accent: {
          DEFAULT: "hsl(216 45% 33%)",       /* lighter ink for emphasis #2E4A7A */
          foreground: "hsl(42 56% 96%)",
        },
        pen: {
          DEFAULT: "hsl(4 63% 44%)",         /* red pen #B8322A */
          foreground: "hsl(0 0% 100%)",
        },
        highlight: "hsl(51 88% 72%)",        /* highlighter #F6E27A */

        /* UI */
        secondary: {
          DEFAULT: "hsl(43 46% 92%)",        /* deeper paper #F4EFE3 */
          foreground: "hsl(223 20% 35%)",
        },
        muted: {
          DEFAULT: "hsl(43 46% 92%)",
          foreground: "hsl(219 12% 40%)",    /* #5B6474, 5.6:1 on paper */
        },
        destructive: {
          DEFAULT: "hsl(4 63% 44%)",
          foreground: "hsl(0 0% 100%)",
        },

        /* Form */
        border: "hsl(41 22% 81%)",           /* ruled line #D9D2C3 */
        input: "hsl(41 22% 76%)",
        ring: "hsl(216 45% 33%)",

        /* Utility */
        gray: "hsl(43 46% 92%)",
        glass: {
          DEFAULT: "hsl(0 0% 100%)",
          border: "hsl(41 22% 81%)",
        },
      },

      fontFamily: {
        sans: ["'Atkinson Hyperlegible'", "Verdana", "system-ui", "sans-serif"],
        display: ["Newsreader", "Georgia", "'Times New Roman'", "serif"],
        serif: ["Newsreader", "Georgia", "'Times New Roman'", "serif"],
      },

      borderRadius: {
        lg: "0.5rem",
        md: "calc(0.5rem - 2px)",
        sm: "calc(0.5rem - 4px)",
        /* Paper cards: keep corners crisp everywhere. */
        xl: "0.5rem",
        "2xl": "0.625rem",
        "3xl": "0.75rem",
      },


      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in-up": {
          "0%": {
            opacity: "0",
            transform: "translateY(20px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
      },

      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in-up": "fade-in-up 0.6s ease-out",
      },

    },
  },
  plugins: [require("tailwindcss-animate")],
};
