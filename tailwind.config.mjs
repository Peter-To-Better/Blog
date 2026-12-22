import typography from '@tailwindcss/typography';

const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // 品牌固定色：不隨深淺模式改變
        navy: { DEFAULT: '#14243A', deep: '#0E1A2B', raised: '#1E3350', line: '#2F4666' },
        electric: { DEFAULT: '#477BFF', light: '#9DB9FF', dark: '#2659E0' },
        ivory: '#F4F1EA',
        mist: '#A9B5C6',
        amber: '#F2A65A',
        // 語意色：值在 global.css，隨深淺模式切換
        paper: v('paper'),
        sheet: v('sheet'),
        ink: v('ink'),
        body: v('body'),
        muted: v('muted'),
        line: v('line'),
        accent: v('accent'),
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Noto Sans TC"', '"Microsoft JhengHei"', 'sans-serif'],
        sans: ['Inter', '"Noto Sans TC"', '-apple-system', '"Microsoft JhengHei"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      maxWidth: { page: '76rem' },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: 'none',
            '--tw-prose-body': 'rgb(var(--body))',
            '--tw-prose-headings': 'rgb(var(--ink))',
            '--tw-prose-lead': 'rgb(var(--body))',
            '--tw-prose-links': 'rgb(var(--accent))',
            '--tw-prose-bold': 'rgb(var(--ink))',
            '--tw-prose-counters': 'rgb(var(--muted))',
            '--tw-prose-bullets': 'rgb(var(--muted))',
            '--tw-prose-hr': 'rgb(var(--line))',
            '--tw-prose-quotes': 'rgb(var(--body))',
            '--tw-prose-quote-borders': '#477BFF',
            '--tw-prose-captions': 'rgb(var(--muted))',
            '--tw-prose-code': 'rgb(var(--ink))',
            '--tw-prose-th-borders': 'rgb(var(--muted) / 0.5)',
            '--tw-prose-td-borders': 'rgb(var(--line))',
            '--tw-prose-pre-bg': '#0E1A2B',
            code: {
              backgroundColor: 'rgb(var(--line) / 0.55)',
              padding: '0.125rem 0.35rem',
              borderRadius: '0.2rem',
              fontWeight: '400',
            },
            'code::before': { content: 'none' },
            'code::after': { content: 'none' },
            'blockquote p:first-of-type::before': { content: 'none' },
            'blockquote p:last-of-type::after': { content: 'none' },
          },
        },
      },
    },
  },
  plugins: [typography],
};
