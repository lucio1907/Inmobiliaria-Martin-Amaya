export type PropertyCondition = 'a-estrenar' | 'excelente' | 'muy-bueno' | 'bueno' | 'a-reciclar';
export type PropertyDisposition = 'frente' | 'contrafrente' | 'lateral' | 'interno';
export type PropertyOrientation = 'N' | 'S' | 'E' | 'O' | 'NE' | 'NO' | 'SE' | 'SO';
export type PropertyAmenity =
  | 'pileta' | 'parrilla' | 'quincho' | 'jardin' | 'patio' | 'balcon' | 'terraza' | 'lavadero'
  | 'baulera' | 'calefaccion' | 'aire-acondicionado' | 'seguridad' | 'ascensor' | 'sum' | 'gimnasio' | 'mascotas';
export type PropertyTerm = 'apto-credito' | 'apto-profesional' | 'acepta-permuta' | 'financiacion';

export interface Property {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  currency: 'USD' | 'ARS';
  operation: 'Venta' | 'Alquiler';
  type: 'Casa' | 'Depto' | 'Lote' | 'Local';
  location: {
    city: string;
    address: string;
    coordinates?: string; // Para lotes o terrenos
  };
  features: {
    m2_total: number;
    m2_covered?: number;
    m2_semicovered?: number;
    m2_land?: number;
    rooms: number;
    bedrooms?: number;
    bathrooms: number;
    /** Legacy yes/no flag, kept in sync with `garages > 0` for older readers. */
    garage: boolean;
    garages?: number;
    /** Building age in years; 0 means brand new. */
    age?: number;
    condition?: PropertyCondition;
    /** Apartment-only details */
    floor?: string;
    disposition?: PropertyDisposition;
    orientation?: PropertyOrientation;
    dimensions?: {
      front: number;
      depth: number;
    };
  };
  /** Monthly building fees (expensas), in ARS. */
  expenses?: number;
  amenities?: PropertyAmenity[];
  terms?: PropertyTerm[];
  images: string[]; // Cloudinary Secure URLs
  public_ids: string[]; // Para borrar assets
  status: 'available' | 'sold' | 'archived';
  featured: boolean;
  /** ISO 8601 date string (Firestore timestamps are serialized when read). */
  createdAt: string;
}
