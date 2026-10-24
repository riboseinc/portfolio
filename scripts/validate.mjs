import { readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { z } from 'zod'

const load = (f) => parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'))
const slug = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'kebab-case slug')
const httpOrTodo = z.string().refine(
  (v) => v.startsWith('todo:') || /^https?:\/\/\S+$/.test(v),
  'must be an http(s) URL or a "todo:" marker',
)

const suiteSchema = z.object({
  id: slug, name: z.string().min(1), domain: slug, org: slug,
  site: httpOrTodo.optional(),
  tagline: z.string().min(1),
  powers: z.array(slug).optional(),
  uses: z.array(slug).optional(),
  curated: z.boolean().optional(),
  deprecated: z.boolean().optional(),
  softwares: z.array(z.object({ name: z.string().min(1), note: z.string().optional() })),
})
const domainSchema = z.object({
  id: slug, name: z.string().min(1), description: z.string().min(1),
  deprecated: z.boolean().optional(),
})
const platformSchema = z.object({
  id: slug, name: z.string().min(1), vendor: z.string().optional(),
  tagline: z.string().min(1), story: z.string().min(1),
  core: slug.optional(), suites: z.array(slug).min(1), builds_on: slug.optional(),
  editions: z.array(z.object({ id: slug, name: z.string().min(1), description: z.string().min(1) })).optional(),
})

const errors = []
const parseSection = (label, file, key, schema) => {
  const items = load(file)[key]
  if (!Array.isArray(items)) {
    errors.push(`${file}: "${key}" must be a list`)
    return []
  }
  return items.flatMap((item, i) => {
    const r = schema.safeParse(item)
    if (!r.success) {
      for (const issue of r.error.issues) {
        errors.push(`${label}[${i}] (${item?.id ?? '?'}): ${issue.path.join('.') || '(root)'} — ${issue.message}`)
      }
      return []
    }
    return [r.data]
  })
}

const platforms = parseSection('platform', 'platforms.yaml', 'platforms', platformSchema)
const domains = parseSection('domain', 'domains.yaml', 'domains', domainSchema)
const suites = parseSection('suite', 'suites.yaml', 'suites', suiteSchema)

const collectIds = (items, label) => {
  const seen = new Map()
  for (const it of items) seen.set(it.id, (seen.get(it.id) ?? 0) + 1)
  for (const [id, n] of seen) if (n > 1) errors.push(`duplicate ${label} id: ${id}`)
  return new Set(seen.keys())
}
const platformIds = collectIds(platforms, 'platform')
const domainIds = collectIds(domains, 'domain')
const suiteIds = collectIds(suites, 'suite')

for (const p of platforms) {
  for (const s of p.suites) if (!suiteIds.has(s)) errors.push(`platform ${p.id}: suites ref "${s}" is not a suite id`)
  if (p.core && !suiteIds.has(p.core)) errors.push(`platform ${p.id}: core "${p.core}" is not a suite id`)
  if (p.builds_on && !platformIds.has(p.builds_on)) errors.push(`platform ${p.id}: builds_on "${p.builds_on}" is not a platform id`)
}
for (const s of suites) {
  if (!domainIds.has(s.domain)) errors.push(`suite ${s.id}: domain "${s.domain}" is not a domain id`)
  for (const p of s.powers ?? []) if (!platformIds.has(p)) errors.push(`suite ${s.id}: powers ref "${p}" is not a platform id`)
  for (const u of s.uses ?? []) if (!suiteIds.has(u)) errors.push(`suite ${s.id}: uses ref "${u}" is not a suite id`)
}

const softwares = suites.reduce((n, s) => n + s.softwares.length, 0)
const uncurated = suites.filter((s) => !s.curated)
const deprecated = suites.filter((s) => s.deprecated)

console.log(`platforms: ${platforms.length} · domains: ${domains.length} · suites: ${suites.length} · softwares: ${softwares}`)
console.log(`uncurated (${uncurated.length}): ${uncurated.map((s) => s.id).join(', ') || 'none'}`)
console.log(`deprecated (${deprecated.length}): ${deprecated.map((s) => s.id).join(', ') || 'none'}`)

if (errors.length) {
  console.error(`\n${errors.length} error(s):`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}
console.log('\nregistry OK')
