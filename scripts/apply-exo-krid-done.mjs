/**
 * Apply done/ → Supabase exercise_library + exercise-media bucket.
 *
 * Requires env:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Usage (from repo root):
 *   node --env-file=.env.local scripts/apply-exo-krid-done.mjs
 *   node --env-file=.env.local scripts/apply-exo-krid-done.mjs --dry-run
 */
import fs from 'fs'
import path from 'path'
import { createClient } from '@supabase/supabase-js'
import { randomUUID } from 'crypto'

const DONE = 'C:/Users/remis/Downloads/exo krid/done'
const MAPPING = path.join(DONE, '_mapping_preview.json')
const DRY = process.argv.includes('--dry-run')

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(url, key, { auth: { persistSession: false } })
const map = JSON.parse(fs.readFileSync(MAPPING, 'utf8').replace(/^\uFEFF/, ''))

function mimeFor(ext) {
  const e = ext.toLowerCase()
  if (e === '.mp4') return 'video/mp4'
  if (e === '.gif') return 'image/gif'
  if (e === '.jpg' || e === '.jpeg') return 'image/jpeg'
  if (e === '.png') return 'image/png'
  if (e === '.webp') return 'image/webp'
  return 'application/octet-stream'
}

/** Storage keys: ASCII only (accents / ° rejected by Supabase). */
function sanitizeStorageKey(relPath) {
  const parts = relPath.replace(/\\/g, '/').split('/')
  return parts
    .map((part, idx) => {
      const isLast = idx === parts.length - 1
      const ext = isLast ? path.extname(part) : ''
      const base = isLast ? path.basename(part, ext) : part
      const slug = base
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9._-]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .toLowerCase()
      return isLast ? `${slug}${ext.toLowerCase()}` : slug
    })
    .join('/')
}

async function loadLookups() {
  const [{ data: sports }, { data: types }] = await Promise.all([
    supabase.from('sports').select('id, label').is('deleted_at', null).is('coach_id', null),
    supabase.from('exercise_types').select('id, label').is('deleted_at', null).is('coach_id', null),
  ])
  const sportByLabel = new Map((sports ?? []).map((s) => [s.label.toLowerCase(), s.id]))
  const typeByLabel = new Map((types ?? []).map((t) => [t.label.toLowerCase(), t.id]))
  // aliases
  if (typeByLabel.has('élastique')) typeByLabel.set('elastique', typeByLabel.get('élastique'))
  return { sportByLabel, typeByLabel }
}

async function uploadMedia(rel, destPath) {
  const abs = path.join(DONE, rel.replace(/\//g, path.sep))
  if (!fs.existsSync(abs)) {
    // Windows accent / encoding fallback: scan sibling by normalized name
    const dir = path.dirname(abs)
    const want = path.basename(abs).normalize('NFC')
    const found = fs.readdirSync(dir).find((n) => n.normalize('NFC') === want || n === path.basename(abs))
    if (!found) throw new Error(`ENOENT ${abs}`)
    const real = path.join(dir, found)
    const key = sanitizeStorageKey(destPath)
    const buf = fs.readFileSync(real)
    const ext = path.extname(key)
    if (DRY) {
      console.log('[dry] upload', key, buf.length)
      return key
    }
    const { error } = await supabase.storage.from('exercise-media').upload(key, buf, {
      contentType: mimeFor(ext),
      upsert: true,
    })
    if (error) throw new Error(`upload ${key}: ${error.message}`)
    return key
  }
  const key = sanitizeStorageKey(destPath)
  const buf = fs.readFileSync(abs)
  const ext = path.extname(key)
  if (DRY) {
    console.log('[dry] upload', key, buf.length)
    return key
  }
  const { error } = await supabase.storage.from('exercise-media').upload(key, buf, {
    contentType: mimeFor(ext),
    upsert: true,
  })
  if (error) throw new Error(`upload ${key}: ${error.message}`)
  return key
}

async function softDeleteMaison() {
  const ids = map.maisonToDelete.map((x) => x.id)
  if (!ids.length) return
  if (DRY) {
    console.log('[dry] soft-delete maison', ids.length)
    return
  }
  const { error } = await supabase
    .from('exercise_library')
    .update({ deleted_at: new Date().toISOString() })
    .in('id', ids)
    .is('coach_id', null)
  if (error) throw new Error(`soft-delete maison: ${error.message}`)
  console.log('Soft-deleted Maison:', ids.length)
}

async function main() {
  const { sportByLabel, typeByLabel } = await loadLookups()
  console.log('Types:', [...typeByLabel.keys()].join(', '))
  console.log('Sports:', [...sportByLabel.keys()].join(', '))

  const onlyFailed = process.argv.includes('--retry-failed')
  const failedListPath = path.join(DONE, '_apply_failed.json')
  let rows = map.rows
  if (onlyFailed) {
    if (!fs.existsSync(failedListPath)) {
      console.error('No _apply_failed.json — run full apply first')
      process.exit(1)
    }
    const failedRels = new Set(JSON.parse(fs.readFileSync(failedListPath, 'utf8')))
    rows = map.rows.filter((r) => failedRels.has(r.rel))
    console.log('Retrying failed:', rows.length)
  } else {
    await softDeleteMaison()
  }

  let updated = 0
  let created = 0
  let failed = 0
  const failedRels = []

  for (const row of rows) {
    try {
      const sportId = sportByLabel.get(String(row.sport).toLowerCase())
      const typeId = typeByLabel.get(String(row.type).toLowerCase())
      if (!sportId) throw new Error(`sport missing: ${row.sport}`)
      if (!typeId) throw new Error(`type missing: ${row.type}`)

      const mediaPath = await uploadMedia(row.rel, row.newMediaPath)

      if (row.action === 'UPDATE_MEDIA' && row.matchId) {
        const patch = {
          name: row.proposedName,
          muscle_group: row.muscle,
          exercise_type: row.type,
          exercise_type_id: typeId,
          sport_id: sportId,
          demo_media_path: mediaPath,
          updated_at: new Date().toISOString(),
        }
        if (DRY) {
          console.log('[dry] update', row.matchName, '→', patch.name, mediaPath)
        } else {
          const { error } = await supabase
            .from('exercise_library')
            .update(patch)
            .eq('id', row.matchId)
          if (error) throw error
        }
        updated++
      } else {
        const id = randomUUID()
        const insert = {
          id,
          coach_id: null,
          name: row.proposedName,
          description: row.cue,
          muscle_group: row.muscle,
          difficulty: null,
          video_url: null,
          demo_media_path: mediaPath,
          exercise_type: row.type,
          exercise_type_id: typeId,
          sport_id: sportId,
          status: 'published',
          allow_duplicate: true,
          allow_download: false,
          source_kind: 'own',
        }
        if (DRY) {
          console.log('[dry] create', insert.name, mediaPath)
        } else {
          const { error } = await supabase.from('exercise_library').insert(insert)
          if (error) throw error
        }
        created++
      }
    } catch (e) {
      failed++
      failedRels.push(row.rel)
      console.error('FAIL', row.rel, e.message || e)
    }
  }

  fs.writeFileSync(failedListPath, JSON.stringify(failedRels, null, 2), 'utf8')
  console.log({ updated, created, failed, dry: DRY, failedList: failedListPath })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
