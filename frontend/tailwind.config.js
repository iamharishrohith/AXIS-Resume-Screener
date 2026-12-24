/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // 60% DOMINANT (Neutral canvas & surfaces)
        canvas: '#f8fafc',
        surface: {
          0: '#ffffff',
          1: '#f1f5f9',
          2: '#e2e8f0',
        },
        // 30% SECONDARY (Structure, hairline, typography)
        ink: {
          primary: '#0f172a',
          secondary: '#334155',
          muted: '#64748b',
          faint: '#94a3b8',
        },
        line: {
          DEFAULT: '#e2e8f0',
          subtle: '#f1f5f9',
          strong: '#cbd5e1',
        },
        // 10% ACCENT (Focal touchpoints & CTAs)
        accent: {
          emerald: '#059669',
          hover: '#047857',
          mint: '#10b981',
          subtle: '#ecfdf5',
          border: '#a7f3d0',
        }
      },
      fontFamily: {
        sans: ['var(--font-urbanist)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['Geist Mono', 'JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
