import PropertyForm from "@/components/PropertyForm";

export default function NewPropertyPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-10 pb-8 border-b border-line">
        <h1 className="heading-display text-4xl md:text-5xl mb-3">Nueva Propiedad</h1>
        <p className="text-ink-soft">Completa los datos para publicar una nueva propiedad en el catálogo.</p>
      </div>
      <PropertyForm />
    </div>
  )
}
