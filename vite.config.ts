import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    // Pin a US time zone so date tests are deterministic and actually exercise
    // the local-vs-UTC difference (a late-evening Pacific time is already
    // "tomorrow" in UTC).
    env: { TZ: 'America/Los_Angeles' },
  },
})
