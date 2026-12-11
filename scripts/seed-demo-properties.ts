/**
 * Adds demo properties located in Baradero, with photos uploaded to Cloudinary.
 * Every property is stored with `demo: true` and every photo is tagged, so
 * `npm run demo:remove` deletes them all.
 *
 * Usage: npm run demo:seed [-- <count>]   (default 12)
 */
import { adminDb } from '../src/lib/firebase-admin.ts'
import { DEMO_FLAG, DEMO_FOLDER, DEMO_TAG, buildDemoProperties } from '../src/lib/demo-properties.ts'
import { PROPERTIES_COLLECTION, setUpDemoEnvironment } from './demo-env.ts'

const cloudinary = setUpDemoEnvironment()
const count = Number(process.argv[2] ?? 12)
if (!Number.isInteger(count) || count < 1 || count > 50) {
  console.error('The count must be a whole number between 1 and 50.')
  process.exit(1)
}

const collection = adminDb.collection(PROPERTIES_COLLECTION)
const HOUR = 60 * 60 * 1000
let created = 0

for (const [index, { photoUrls, ...property }] of buildDemoProperties(count).entries()) {
  const taken = await collection.where('slug', '==', property.slug).limit(1).get()
  if (!taken.empty) {
    console.warn(`Skipped "${property.title}": slug ${property.slug} is already used.`)
    continue
  }

  const uploads: { secure_url: string; public_id: string }[] = []
  try {
    for (const url of photoUrls) {
      uploads.push(await cloudinary.uploader.upload(url, { folder: DEMO_FOLDER, tags: [DEMO_TAG] }))
    }
    await collection.add({
      ...property,
      [DEMO_FLAG]: true,
      images: uploads.map((upload) => upload.secure_url),
      public_ids: uploads.map((upload) => upload.public_id),
      // Spread publication times so listings sorted by date look natural
      createdAt: new Date(Date.now() - index * 7 * HOUR),
    })
    created++
    console.log(`✓ ${property.type.padEnd(5)} ${property.title} — ${property.location.address} (/propiedades/${property.slug})`)
  } catch (error) {
    // Leave nothing half-created: drop the photos this property already uploaded
    await Promise.allSettled(uploads.map((upload) => cloudinary.uploader.destroy(upload.public_id)))
    console.error(`✗ ${property.title}:`, error instanceof Error ? error.message : error)
  }
}

console.log(`\nCreated ${created} of ${count} demo properties. Remove them with: npm run demo:remove`)
if (created < count) process.exitCode = 1
