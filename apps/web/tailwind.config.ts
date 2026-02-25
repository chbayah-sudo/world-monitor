import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#05050f',
        'surface-1': '#0f0f1e',
        'surface-2': '#1a1a2e',
        'surface-3': '#252538',
        cyan: {
          DEFAULT: '#00d4ff',
          dim: 'rgba(0,212,255,0.15)',
          glow: 'rgba(0,212,255,0.3)',
        },
        violet: {
          DEFAULT: '#7c3aed',
          dim: 'rgba(124,58,237,0.15)',
        },
        amber: {
          DEFAULT: '#f59e0b',
          dim: 'rgba(245,158,11,0.15)',
        },
        emerald: {
          DEFAULT: '#10b981',
        },
        rose: {
          DEFAULT: '#f43f5e',
        },
        'text-0': '#f0f4ff',
        'text-1': '#a0a8c0',
        'text-2': '#505870',
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(0,212,255,0.25), 0 0 40px rgba(0,212,255,0.1)',
        'glow-cyan-sm': '0 0 10px rgba(0,212,255,0.3)',
        'glow-violet': '0 0 20px rgba(124,58,237,0.25), 0 0 40px rgba(124,58,237,0.1)',
        'glow-amber': '0 0 20px rgba(245,158,11,0.25)',
        'panel': '0 0 0 1px rgba(100,120,200,0.1), 0 24px 64px rgba(0,0,0,0.6)',
      },
      backgroundImage: {
        'grid-void': 'linear-gradient(rgba(100,120,200,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(100,120,200,0.03) 1px, transparent 1px)',
        'gradient-cyan': 'linear-gradient(135deg, rgba(0,212,255,0.1) 0%, transparent 60%)',
        'gradient-violet': 'linear-gradient(135deg, rgba(124,58,237,0.1) 0%, transparent 60%)',
      },
      backgroundSize: {
        'grid': '32px 32px',
      },
      animation: {
        'pulse-live': 'pulse-live 2s ease-in-out infinite',
        'scan': 'scan 3s linear infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        'pulse-live': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.4', transform: 'scale(0.85)' },
        },
        'scan': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
