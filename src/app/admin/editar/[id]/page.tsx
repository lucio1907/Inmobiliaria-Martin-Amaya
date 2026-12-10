import PropertyForm from "@/components/PropertyForm";
import { adminDb } from "@/lib/firebase-admin";
import { Property } from "@/types/property";
import { notFound } from "next/navigation";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doc = await adminDb.collection('properties').doc(id).get();
  
  if (!doc.exists) notFound();
  
  const data = doc.data();
  const property = { 
    id: doc.id, 
    ...data,
    createdAt: data?.createdAt?.toDate?.()?.toISOString() || new Date(data?.createdAt).toISOString(),
  } as Property;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-10 pb-8 border-b border-line">
        <h1 className="heading-display text-4xl md:text-5xl mb-3">Editar Propiedad</h1>
        <p className="text-ink-soft">Modifica los datos de la propiedad seleccionada.</p>
      </div>
      <PropertyForm initialData={property} isEditing />
    </div>
  )
}
