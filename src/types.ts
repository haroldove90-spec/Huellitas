export type Role = 'owner' | 'business' | 'admin';

export type Zone = 'Los Reyes Ixtacala' | 'Tlalnepantla' | 'Coacalco';

export type BusinessCategory =
  | 'Veterinaria'
  | 'Estética Canina'
  | 'Pet Shop'
  | 'Paseos'
  | 'Pensión'
  | 'Parque Pet-Friendly';

export type PlanTier = 'Básico' | 'Destacado' | 'Pro';

export type SubscriptionStatus = 'Activo' | 'Por vencer' | 'Suspendido';

export type OwnerTab = 'feed' | 'directory' | 'alerts' | 'pets';
export type BusinessTab = 'dashboard' | 'promos' | 'profile';
export type AdminTab = 'overview' | 'businesses' | 'moderation';

export interface Promotion {
  id: string;
  title: string;
  discountBadge: string;
  description: string;
  validUntil: string;
  active: boolean;
  autoRenew: boolean;
  redemptions: number;
  saves: number;
}

export interface Business {
  id: string;
  name: string;
  category: BusinessCategory;
  zone: Zone;
  address: string;
  hours: string;
  isOpenNow: boolean;
  hasEmergency: boolean;
  whatsapp: string;
  phone: string;
  rating: number;
  distanceKm: number;
  mapCoords: { x: number; y: number };
  services: string[];
  description: string;
  image?: string;
  plan: PlanTier;
  status: SubscriptionStatus;
  renewalDate: string;
  monthlyViews: number;
  whatsappClicks: number;
  savedPromosCount: number;
  promotion: Promotion | null;
}

export interface AlertItem {
  id: string;
  type: 'lost' | 'adoption';
  petName: string;
  species: 'Perro' | 'Gato' | 'Otro';
  breed: string;
  zone: Zone;
  locationRef: string;
  date: string;
  marks: string;
  ownerName: string;
  contactPhone: string;
  image?: string;
  status: 'active' | 'resolved';
  featured?: boolean;
  moderationStatus: 'approved' | 'pending';
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorRoleLabel: string;
  zone: Zone;
  category: 'Comunidad' | 'Veterinarias' | 'Perdidos' | 'Adopciones';
  title: string;
  body: string;
  createdAt: string;
  likes: number;
  likedByMe?: boolean;
  commentsCount: number;
  image?: string;
  linkedBusinessId?: string;
  featured?: boolean;
  moderationStatus: 'approved' | 'pending';
}

export interface VaccineRecord {
  id: string;
  name: string;
  kind: 'Vacuna' | 'Desparasitación' | 'Revisión';
  dateApplied: string;
  nextDueDate: string;
  clinic: string;
  completed: boolean;
}

export interface PetProfile {
  id: string;
  name: string;
  species: 'Perro' | 'Gato';
  breed: string;
  age: string;
  weight: string;
  notes: string;
  image?: string;
  records: VaccineRecord[];
}

export interface AppState {
  brandName: string;
  role: Role;
  activeBusinessId: string;
  businesses: Business[];
  alerts: AlertItem[];
  posts: CommunityPost[];
  pets: PetProfile[];
  savedBusinessPromoIds: string[];
}
