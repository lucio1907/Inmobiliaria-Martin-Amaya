'use server'

import { toIsoDate } from '@/lib/dates'
import type { Query, QueryDocumentSnapshot } from 'firebase-admin/firestore'
import { adminDb } from '@/lib/firebase-admin'
import { Property } from '@/types/property'
import { revalidatePath } from 'next/cache'

const COLLECTION_NAME = 'properties'

export async function getProperties(filters?: Partial<{
  type: string;
  operation: string;
  minPrice: number;
  maxPrice: number;
  location: string;
  q: string;
  featured: boolean;
}>) {
  try {
    let query: Query = adminDb.collection(COLLECTION_NAME);

    if (filters?.type && filters.type !== 'all') {
      query = query.where('type', '==', filters.type);
    }
    if (filters?.operation && filters.operation !== 'all') {
      query = query.where('operation', '==', filters.operation);
    }
    if (filters?.featured) {
      query = query.where('featured', '==', true);
    }
    if (filters?.minPrice) {
      query = query.where('price', '>=', filters.minPrice);
    }
    if (filters?.maxPrice) {
      query = query.where('price', '<=', filters.maxPrice);
    }
    if (filters?.location) {
      // Keep legacy support but favor 'q' if provided
      query = query.where('location.city', '>=', filters.location)
                   .where('location.city', '<=', filters.location + '\uf8ff');
    }

    const snapshot = await query.get();
    let properties = snapshot.docs.map((doc: QueryDocumentSnapshot) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: toIsoDate(data.createdAt),
      };
    }) as Property[];

    // Manual sort to avoid composite index requirement for now
    properties.sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    // Fuzzy search / Keyword filtering (in-memory)
    if (filters?.q) {
      const searchTerm = filters.q.toLowerCase();
      properties = properties.filter(p => 
        p.title.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm) ||
        p.location.city.toLowerCase().includes(searchTerm) ||
        p.location.address.toLowerCase().includes(searchTerm)
      );
    }

    return properties;
  } catch (error) {
    console.error('Error fetching properties:', error);
    return [];
  }
}

export async function getPropertyBySlug(slug: string) {
  if (!slug) return null;
  try {
    const snapshot = await adminDb.collection(COLLECTION_NAME).where('slug', '==', slug).limit(1).get();
    if (snapshot.empty) return null;
    const doc = snapshot.docs[0];
    const data = doc.data();
    return { 
      id: doc.id, 
      ...data,
      createdAt: toIsoDate(data.createdAt),
    } as Property;
  } catch (error) {
    console.error('Error fetching property by slug:', error);
    return null;
  }
}

export async function createProperty(data: Omit<Property, 'id' | 'createdAt'>) {
  try {
    const docRef = await adminDb.collection(COLLECTION_NAME).add({
      ...data,
      createdAt: new Date(),
    });
    revalidatePath('/');
    revalidatePath('/propiedades');
    revalidatePath('/admin');
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error creating property:', error);
    return { success: false, error: 'Failed to create property' };
  }
}

export async function updateProperty(id: string, data: Partial<Property>) {
  try {
    // id and createdAt are owned by the server: never let a client payload overwrite them
    const editable: Partial<Property> = { ...data };
    delete editable.id;
    delete editable.createdAt;
    await adminDb.collection(COLLECTION_NAME).doc(id).update(editable);
    revalidatePath('/');
    revalidatePath('/propiedades');
    revalidatePath(`/propiedades/${data.slug || id}`);
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Error updating property:', error);
    return { success: false, error: 'Failed to update property' };
  }
}

export async function deleteProperty(id: string) {
  try {
    // 1. Fetch property to get public_ids
    const doc = await adminDb.collection(COLLECTION_NAME).doc(id).get();
    const data = doc.data() as Property | undefined;

    // 2. Delete images from Cloudinary if they exist
    if (data?.public_ids && data.public_ids.length > 0) {
      const { deleteCloudinaryImage } = await import('./cloudinary');
      const results = await Promise.all(
        data.public_ids.map(publicId => deleteCloudinaryImage(publicId))
      );

      // If any image could not be deleted, keep the property so no image is left orphaned without a record.
      const failedIndexes = results.flatMap((result, i) => (result.success ? [] : [i]));
      if (failedIndexes.length > 0) {
        // Drop the images that were deleted, so the property never points to missing pictures
        // and a retry only needs to delete the remaining ones.
        if (failedIndexes.length < data.public_ids.length) {
          const keptImages = failedIndexes.map(i => data.images?.[i]).filter((url): url is string => Boolean(url));
          // Legacy documents may hold image URLs without a Cloudinary id: those were not touched, keep them
          const untrackedImages = (data.images ?? []).slice(data.public_ids.length);
          await adminDb.collection(COLLECTION_NAME).doc(id).update({
            public_ids: failedIndexes.map(i => data.public_ids[i]),
            images: [...keptImages, ...untrackedImages],
          });
          revalidatePath('/');
          revalidatePath('/propiedades');
          revalidatePath(`/propiedades/${data.slug || id}`);
          revalidatePath('/admin');
        }
        return {
          success: false,
          reason: 'image-delete-failed' as const,
          failedImages: failedIndexes.length,
          error: 'Some images could not be deleted from Cloudinary; the property was kept',
        };
      }
    }

    // 3. Delete from Firestore
    await adminDb.collection(COLLECTION_NAME).doc(id).delete();
    
    revalidatePath('/');
    revalidatePath('/propiedades');
    revalidatePath(`/propiedades/${data?.slug || id}`);
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Error deleting property and its images:', error);
    return { success: false, error: 'Failed to delete property' };
  }
}
