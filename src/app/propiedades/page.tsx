import { getProperties } from "@/app/actions/properties";
import PropertyCard from "@/components/PropertyCard";
import { SkeletonGrid } from "@/components/SkeletonLoader";
import ScrollReveal from "@/components/ScrollReveal";
import TextReveal from "@/components/motion/TextReveal";
import { Suspense } from "react";

export const metadata = {
  title: "Propiedades | Amaya",
  description: "Explora nuestro catálogo completo de casas, departamentos y terrenos de lujo.",
};

export const revalidate = 3600; // revalidate at most every hour

type CatalogSearchParams = Partial<Record<'type' | 'operation' | 'location' | 'q' | 'minPrice' | 'maxPrice', string>>;

async function PropertiesList({ searchParams }: { searchParams: CatalogSearchParams }) {
  const params = searchParams;
  const properties = await getProperties({
    type: params.type,
    operation: params.operation,
    location: params.location,
    q: params.q,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
  });

  if (properties.length === 0) {
    return (
      <ScrollReveal className="rounded-xl border border-line px-6 py-20 text-center md:py-28">
        <h3 className="heading-display mb-4 text-3xl md:text-4xl">No se encontraron resultados</h3>
        <p className="mx-auto max-w-md text-base leading-relaxed text-ink-soft">Prueba ajustando tus filtros de búsqueda para encontrar lo que necesitas.</p>
      </ScrollReveal>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  );
}

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<CatalogSearchParams> }) {
  const params = await searchParams;
  return (
    <div className="flex flex-col pb-20">
      {/* Header area */}
      <header className="container-custom pt-16 pb-12 md:pt-24 md:pb-16">
        <TextReveal
          as="h1"
          text="Propiedades"
          immediate
          className="heading-display text-6xl md:text-7xl lg:text-8xl"
        />
        <ScrollReveal delay={0.2} className="mt-6 md:mt-8">
          <p className="max-w-xl text-lg leading-relaxed text-ink-soft md:text-xl">
            Explora nuestro catálogo exclusivo y encuentra la propiedad que siempre soñaste.
          </p>
        </ScrollReveal>
        <div className="hairline mt-12 md:mt-16" />
      </header>

      {/* Grid area */}
      <div className="container-custom">
        {/* We could add horizontal filters here in the future */}
        <Suspense fallback={<SkeletonGrid count={6} />}>
          <PropertiesList searchParams={params} />
        </Suspense>
      </div>
    </div>
  );
}
