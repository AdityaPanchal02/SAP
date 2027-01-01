/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  theme: {
    extend: {
      colors: {
        'sap-orange': '#F5931E',
        'sap-orange-bright': '#FFA733',
        'sap-orange-deep': '#E0750B',
        'sap-orange-soft': '#FFF4E6',
        'sap-charcoal': '#1E2023',
        'sap-dark': '#16171A',
        'sap-surface': '#F6F6F6',
        'sap-border': '#E5E5E5',
        'sap-muted': '#6B7280',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
