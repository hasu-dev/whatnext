/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // an explicit include keeps vitest out of nested checkouts such as
  // .claude/worktrees, which would otherwise run a second copy of the tests
  test: { include: ['tests/**/*.test.ts'] },
})
