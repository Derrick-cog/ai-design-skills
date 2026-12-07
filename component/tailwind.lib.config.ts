import type { Config } from 'tailwindcss'

import preset from './src/tailwind/preset'

/**
 * Build-time only: compiles src/styles/ui-entry.css into dist/ui.css for apps
 * that don't run Tailwind. Not shipped, and not the config consuming apps use —
 * they import the preset into their own tailwind.config.
 *
 * Preflight is off deliberately: ui.css drops into existing apps and must not
 * restyle their markup. src/styles/ui-base.css supplies the few Preflight rules
 * our components actually need, scoped to `sui-*`.
 */
export default {
  presets: [preset],
  content: ['./src/components/**/*.tsx', './src/lib/**/*.ts'],
  corePlugins: {
    preflight: false,
  },
} satisfies Config
