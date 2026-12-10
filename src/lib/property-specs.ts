import type { LucideIcon } from 'lucide-react'
import { MapPin, BedDouble, Bath, Square, Car, BedSingle, CalendarDays, Hammer, Receipt, Layers, DoorOpen, Compass } from 'lucide-react'
import type { Property } from '@/types/property'
import {
  AMENITY_OPTIONS,
  CONDITION_OPTIONS,
  DISPOSITION_OPTIONS,
  ORIENTATION_OPTIONS,
  TERM_OPTIONS,
  garageCount,
  labelFor,
} from '@/lib/property-options'

export interface PropertySpec {
  icon: LucideIcon
  label: string
  value: string | number | undefined
}

/** Technical details shown on the property page, in display order, skipping fields that do not apply or are empty. */
export function buildPropertySpecs(property: Property): PropertySpec[] {
  const f = property.features;
  const isLote = property.type === 'Lote';
  const isDepto = property.type === 'Depto';
  const garages = garageCount(f);

  // Optional fields only show up when they were filled in
  return [
    { icon: Square, label: 'Superficie', value: `${f.m2_total} m²`, show: true },
    { icon: Square, label: 'Sup. cubierta', value: `${f.m2_covered} m²`, show: !isLote && !!f.m2_covered },
    { icon: Square, label: 'Sup. semicubierta', value: `${f.m2_semicovered} m²`, show: !isLote && !!f.m2_semicovered },
    { icon: Square, label: 'Terreno', value: `${f.m2_land} m²`, show: !isLote && !isDepto && !!f.m2_land },
    { icon: BedDouble, label: 'Ambientes', value: f.rooms, show: !isLote },
    { icon: BedSingle, label: 'Dormitorios', value: f.bedrooms, show: !isLote && !!f.bedrooms },
    { icon: Bath, label: 'Baños', value: f.bathrooms, show: !isLote },
    { icon: Car, label: 'Cocheras', value: garages > 0 ? garages : 'No', show: !isLote },
    { icon: CalendarDays, label: 'Antigüedad', value: f.age === 0 ? 'A estrenar' : `${f.age} ${f.age === 1 ? 'año' : 'años'}`, show: !isLote && f.age != null },
    { icon: Hammer, label: 'Estado', value: labelFor(CONDITION_OPTIONS, f.condition), show: !isLote && !!f.condition },
    { icon: Receipt, label: 'Expensas', value: `$ ${new Intl.NumberFormat('es-AR').format(property.expenses ?? 0)}`, show: !isLote && !!property.expenses },
    { icon: Layers, label: 'Piso', value: f.floor, show: isDepto && !!f.floor },
    { icon: DoorOpen, label: 'Disposición', value: labelFor(DISPOSITION_OPTIONS, f.disposition), show: isDepto && !!f.disposition },
    { icon: Compass, label: 'Orientación', value: labelFor(ORIENTATION_OPTIONS, f.orientation), show: isDepto && !!f.orientation },
    { icon: MapPin, label: 'Frente', value: `${property.features.dimensions?.front} m`, show: property.type === 'Lote' && property.features.dimensions?.front },
    { icon: MapPin, label: 'Fondo', value: `${property.features.dimensions?.depth} m`, show: property.type === 'Lote' && property.features.dimensions?.depth }
  ]
    .filter(item => item.show)
    .map(({ icon, label, value }) => ({ icon, label, value }));
}

/** Amenities to list on the property page (lots have none). */
export function selectedAmenities(property: Property) {
  if (property.type === 'Lote') return []
  return AMENITY_OPTIONS.filter(option => property.amenities?.includes(option.value))
}

/** Commercial terms to list on the property page. */
export function selectedTerms(property: Property) {
  return TERM_OPTIONS.filter(option => property.terms?.includes(option.value))
}
