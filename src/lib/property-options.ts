import type {
  Property,
  PropertyAmenity,
  PropertyCondition,
  PropertyDisposition,
  PropertyOrientation,
  PropertyTerm,
} from '@/types/property'

// Single source of truth for property option values and their Spanish labels,
// shared by the admin form and the public detail page.

export const CONDITION_OPTIONS: { value: PropertyCondition; label: string }[] = [
  { value: 'a-estrenar', label: 'A estrenar' },
  { value: 'excelente', label: 'Excelente' },
  { value: 'muy-bueno', label: 'Muy bueno' },
  { value: 'bueno', label: 'Bueno' },
  { value: 'a-reciclar', label: 'A reciclar' },
]

export const DISPOSITION_OPTIONS: { value: PropertyDisposition; label: string }[] = [
  { value: 'frente', label: 'Frente' },
  { value: 'contrafrente', label: 'Contrafrente' },
  { value: 'lateral', label: 'Lateral' },
  { value: 'interno', label: 'Interno' },
]

export const ORIENTATION_OPTIONS: { value: PropertyOrientation; label: string }[] = [
  { value: 'N', label: 'Norte' },
  { value: 'NE', label: 'Noreste' },
  { value: 'E', label: 'Este' },
  { value: 'SE', label: 'Sudeste' },
  { value: 'S', label: 'Sur' },
  { value: 'SO', label: 'Sudoeste' },
  { value: 'O', label: 'Oeste' },
  { value: 'NO', label: 'Noroeste' },
]

export const AMENITY_OPTIONS: { value: PropertyAmenity; label: string }[] = [
  { value: 'pileta', label: 'Pileta' },
  { value: 'parrilla', label: 'Parrilla' },
  { value: 'quincho', label: 'Quincho' },
  { value: 'jardin', label: 'Jardín' },
  { value: 'patio', label: 'Patio' },
  { value: 'balcon', label: 'Balcón' },
  { value: 'terraza', label: 'Terraza' },
  { value: 'lavadero', label: 'Lavadero' },
  { value: 'baulera', label: 'Baulera' },
  { value: 'calefaccion', label: 'Calefacción' },
  { value: 'aire-acondicionado', label: 'Aire acondicionado' },
  { value: 'seguridad', label: 'Seguridad 24 h' },
  { value: 'ascensor', label: 'Ascensor' },
  { value: 'sum', label: 'SUM' },
  { value: 'gimnasio', label: 'Gimnasio' },
  { value: 'mascotas', label: 'Apto mascotas' },
]

export const TERM_OPTIONS: { value: PropertyTerm; label: string }[] = [
  { value: 'apto-credito', label: 'Apto crédito' },
  { value: 'apto-profesional', label: 'Apto profesional' },
  { value: 'acepta-permuta', label: 'Acepta permuta' },
  { value: 'financiacion', label: 'Financiación' },
]

export function labelFor<T extends string>(options: { value: T; label: string }[], value: T | undefined) {
  return options.find((option) => option.value === value)?.label
}

/** Garage count with a fallback for properties saved before `garages` existed. */
export function garageCount(features: Property['features']): number {
  return features.garages ?? (features.garage ? 1 : 0)
}
