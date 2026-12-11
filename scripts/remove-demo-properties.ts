/**
 * Deletes every demo property (stored with `demo: true`) and every demo photo in Cloudinary.
 * Real properties are never touched: only documents carrying the demo flag are read.
 *
 * Usage: npm run demo:remove
 */
import { adminDb } from '../src/lib/firebase-admin.ts'
import { DEMO_FLAG, DEMO_TAG } from '../src/lib/demo-properties.ts'
import { PROPERTIES_COLLECTION, setUpDemoEnvironment } from './demo-env.ts'

const cloudinary = setUpDemoEnvironment()

const snapshot = await adminDb.collection(PROPERTIES_COLLECTION).where(DEMO_FLAG, '==', true).get()
let failed = 0

for (const doc of snapshot.docs) {
  const { title, public_ids = [] } = doc.data() as { title: string; public_ids?: string[] }
  try {
    for (const publicId of public_ids) await cloudinary.uploader.destroy(publicId)
    await doc.ref.delete()
    console.log(`✓ Removed ${title}`)
  } catch (error) {
    failed++
    console.error(`✗ ${title}:`, error instanceof Error ? error.message : error)
  }
}

// Catch demo photos left behind by an interrupted seed run (Cloudinary deletes up to 100 per call)
let orphans = 0
for (;;) {
  const result = await cloudinary.api.delete_resources_by_tag(DEMO_TAG)
  const deleted = Object.keys(result.deleted ?? {}).length
  orphans += deleted
  if (!result.partial || deleted === 0) break
}

console.log(`\nRemoved ${snapshot.size - failed} demo properties${orphans ? ` and ${orphans} leftover photos` : ''}.`)
if (failed > 0) process.exitCode = 1
