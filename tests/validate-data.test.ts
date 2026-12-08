import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const TEMPLATE = JSON.parse(readFileSync(join(ROOT, 'data/conferences/_TEMPLATE.json'), 'utf8'))

/** Run the validator on a throwaway copy of the repo holding one entry. */
function validate(overrides: Record<string, unknown>) {
  const root = mkdtempSync(join(tmpdir(), 'whatnext-validate-'))
  mkdirSync(join(root, 'scripts'))
  mkdirSync(join(root, 'data/conferences'), { recursive: true })
  for (const file of ['scripts/validate-data.mjs', 'data/schema.json', 'data/tags.json']) {
    copyFileSync(join(ROOT, file), join(root, file))
  }
  const entry = { ...TEMPLATE, ...overrides }
  writeFileSync(join(root, 'data/conferences', `${entry.id}.json`), JSON.stringify(entry))
  const run = spawnSync(process.execPath, [join(root, 'scripts/validate-data.mjs')], { encoding: 'utf8' })
  rmSync(root, { recursive: true })
  return { status: run.status, output: run.stdout + run.stderr }
}

describe('validate-data', () => {
  it.each([[{}], [{ updatedAt: '2028-02-29' }], [{ tz: 'UTC+14' }], [{ tz: 'UTC-5:30' }]])(
    'accepts %j',
    (overrides) => {
      expect(validate(overrides).status).toBe(0)
    },
  )

  it.each([
    // Date.parse alone accepts these and rolls them into the next month
    [{ deadline: '2027-02-30T23:59:59' }, 'deadline "2027-02-30T23:59:59" is not a valid date'],
    [{ abstractDeadline: '2026-11-31T23:59:59' }, 'abstractDeadline "2026-11-31T23:59:59" is not a valid date'],
    [{ updatedAt: '2026-02-29' }, 'updatedAt "2026-02-29" is not a valid date'],
    // offsets beyond ±14h used to pass and gave a NaN cutoff in the app
    [{ tz: 'UTC+99' }, '"tz" (“UTC+99”) does not match'],
    [{ tz: 'UTC+15' }, '"tz" (“UTC+15”) does not match'],
    [{ tz: 'UTC+5:60' }, '"tz" (“UTC+5:60”) does not match'],
  ])('rejects %j', (overrides, message) => {
    const result = validate(overrides)
    expect(result.status).toBe(1)
    expect(result.output).toContain(message)
  })
})
