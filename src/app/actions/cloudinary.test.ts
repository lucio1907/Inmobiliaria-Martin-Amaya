import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildProperty } from '@/test/factories'

const cloudinary = vi.hoisted(() => ({
  config: vi.fn(),
  uploader: { destroy: vi.fn() },
}))

vi.mock('cloudinary', () => ({ v2: cloudinary }))

/** Loads a fresh copy of the module so its import-time SDK configuration runs again. */
async function loadModule() {
  vi.resetModules()
  return import('./cloudinary')
}

let consoleError: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  cloudinary.uploader.destroy.mockReset()
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('cloudinary configuration', () => {
  it('configures the SDK from the environment credentials when the module loads', async () => {
    const credentials = {
      cloud_name: `cloud-${buildProperty().id}`,
      api_key: `key-${buildProperty().id}`,
      api_secret: `secret-${buildProperty().id}`,
    }
    vi.stubEnv('NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME', credentials.cloud_name)
    vi.stubEnv('CLOUDINARY_API_KEY', credentials.api_key)
    vi.stubEnv('CLOUDINARY_API_SECRET', credentials.api_secret)

    await loadModule()

    expect(cloudinary.config).toHaveBeenLastCalledWith(credentials)
  })
})

describe('deleteCloudinaryImage', () => {
  it('destroys the image with the given public id and returns the Cloudinary result', async () => {
    const { deleteCloudinaryImage } = await loadModule()
    const publicId = `properties/${buildProperty().slug}`
    const cloudinaryResult = { result: 'ok' }
    cloudinary.uploader.destroy.mockResolvedValue(cloudinaryResult)

    const result = await deleteCloudinaryImage(publicId)

    expect(cloudinary.uploader.destroy).toHaveBeenCalledWith(publicId)
    expect(result).toEqual({ success: true, result: cloudinaryResult })
  })

  it('reports failure instead of throwing when Cloudinary rejects, and logs the error', async () => {
    const { deleteCloudinaryImage } = await loadModule()
    const failure = new Error('invalid signature')
    cloudinary.uploader.destroy.mockRejectedValue(failure)

    const result = await deleteCloudinaryImage(`properties/${buildProperty().slug}`)

    expect(result).toMatchObject({ success: false, error: expect.any(String) })
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), failure)
  })
})
