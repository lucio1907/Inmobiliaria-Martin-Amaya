import { v2 as cloudinary } from 'cloudinary'

const REQUIRED = [
  'FIREBASE_ADMIN_PROJECT_ID',
  'FIREBASE_ADMIN_CLIENT_EMAIL',
  'FIREBASE_ADMIN_PRIVATE_KEY',
  'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
]

/** Fails fast, naming the missing variables (never their values), and configures Cloudinary. */
export function setUpDemoEnvironment() {
  const missing = REQUIRED.filter((name) => !process.env[name])
  if (missing.length > 0) {
    console.error(`Missing environment variables: ${missing.join(', ')}. Run the script through its npm command, which loads .env.local.`)
    process.exit(1)
  }

  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  })
  return cloudinary
}

export const PROPERTIES_COLLECTION = 'properties'
