export type UserRole = 'customer' | 'sourcer' | 'recycler' | 'admin';

export type IndianCity = 'Coimbatore' | 'Chennai' | 'Bengaluru' | 'Hyderabad' | 'Pune';

export type CategoryId =
  | 'smartphones'
  | 'laptops'
  | 'computers'
  | 'televisions'
  | 'appliances'
  | 'batteries'
  | 'cables'
  | 'circuit-boards'
  | 'printers'
  | 'networking';

export type ItemCondition = 'Working' | 'Minor Issues' | 'Non-Working' | 'Scrap / Parts';

export type ListingStatus =
  | 'open'
  | 'quoted'
  | 'accepted'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type PickupStage =
  | 'confirmed'
  | 'assigned'
  | 'en_route'
  | 'collected'
  | 'price_confirmed'
  | 'completed';

export type VerificationStatus = 'verified' | 'pending' | 'rejected';

export interface Category {
  id: CategoryId;
  name: string;
  shortDesc: string;
  image: string;
  collectorCount: number;
  avgRatePerKg: number;
  recyclablePercent: number;
  accentTint: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: IndianCity;
  area: string;
  address: string;
  pincode: string;
  joinedDate: string;
  accountType: 'Household' | 'Business';
  totalSales: number;
  totalEarnings: number;
  eWasteKg: number;
  savedSourcerIds: string[];
  status: 'active' | 'flagged';
}

export interface VerificationDoc {
  id: string;
  label: string;
  docNumber: string;
  uploadedAt: string;
  status: 'submitted' | 'approved' | 'rejected';
}

export interface Sourcer {
  id: string;
  businessName: string;
  ownerName: string;
  phone: string;
  email: string;
  city: IndianCity;
  area: string;
  address: string;
  serviceRadiusKm: number;
  rating: number;
  reviewCount: number;
  distanceKm: number;
  categories: CategoryId[];
  availability: string;
  isAvailableNow: boolean;
  indicativePricing: string;
  avgPayoutMultiplier: number;
  completedPickups: number;
  responseTimeMins: number;
  verificationStatus: VerificationStatus;
  hasAvatarPhoto: boolean;
  avatarUrl?: string;
  avatarTone: string;
  bio: string;
  documents: VerificationDoc[];
  monthlyEarnings: number;
  joinedDate: string;
}

export interface Recycler {
  id: string;
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  city: IndianCity;
  facilityLocation: string;
  specialization: CategoryId[];
  monthlyCapacityKg: number;
  processedKgYTD: number;
  authorizationCode: string;
  verificationStatus: VerificationStatus;
  rating: number;
  activeBulkOrders: number;
  documents: VerificationDoc[];
  joinedDate: string;
}

export interface Listing {
  id: string;
  customerId: string;
  customerName: string;
  title: string;
  categoryId: CategoryId;
  brand: string;
  model: string;
  condition: ItemCondition;
  ageYears: number;
  quantity: number;
  estimatedWeightKg: number;
  expectedPrice: number;
  city: IndianCity;
  area: string;
  pickupAddress: string;
  contactPhone: string;
  images: string[];
  notes: string;
  status: ListingStatus;
  createdAt: string;
  acceptedQuotationId?: string;
  isBulkLot?: boolean;
  aiAnalysis?: AIAnalysisResult;
}

export interface AIAnalysisResult {
  categoryId: CategoryId;
  categoryName: string;
  brandModel: string;
  condition: ItemCondition;
  reusabilityScoreLabel: string;
  reusabilitySummary: string;
  estimatedMin: number;
  estimatedMax: number;
  materialHighlights: string[];
  confidenceLabel: string;
  analyzedAt: string;
}

export interface Quotation {
  id: string;
  listingId: string;
  sourcerId: string;
  sourcerName: string;
  sourcerRating: number;
  distanceKm: number;
  offeredPrice: number;
  pickupDate: string;
  pickupTimeSlot: string;
  estimatedArrivalText: string;
  notes: string;
  status: 'pending' | 'accepted' | 'rejected' | 'expired';
  createdAt: string;
  isVerified: boolean;
  isBulkQuote?: boolean;
}

export interface PickupTimelineStep {
  stage: PickupStage;
  label: string;
  timestamp?: string;
  completed: boolean;
  note: string;
}

export interface Pickup {
  id: string;
  listingId: string;
  listingTitle: string;
  categoryId: CategoryId;
  customerId: string;
  customerName: string;
  customerPhone: string;
  sourcerId: string;
  sourcerName: string;
  sourcerPhone: string;
  city: IndianCity;
  address: string;
  scheduledDate: string;
  timeSlot: string;
  agreedPrice: number;
  finalPrice: number;
  weightKg: number;
  stage: PickupStage;
  status: 'pending' | 'accepted' | 'scheduled' | 'in_progress' | 'completed';
  paymentStatus: 'awaiting' | 'processed_demo';
  otpCode: string;
  timeline: PickupTimelineStep[];
}

export interface Transaction {
  id: string;
  pickupId?: string;
  listingTitle: string;
  categoryId: CategoryId;
  city: IndianCity;
  customerName: string;
  sourcerName: string;
  recyclerName?: string;
  grossAmount: number;
  commissionPercent: number;
  commissionAmount: number;
  netPayout: number;
  weightKg: number;
  date: string;
  type: 'customer_sale' | 'bulk_recycler';
  status: 'completed' | 'settled' | 'processing';
}

export interface Dispute {
  id: string;
  pickupId: string;
  listingTitle: string;
  raisedBy: string;
  city: IndianCity;
  reason: string;
  amountDisputed: number;
  status: 'open' | 'reviewing' | 'resolved';
  createdAt: string;
}

export interface PlatformConfig {
  commissionPercent: number;
  bulkCommissionPercent: number;
  minPickupWeightKg: number;
  defaultServiceRadiusKm: number;
  maxFreePickupSlotsPerDay: number;
  autoAssignVerifiedPartners: boolean;
  allowInstantQuotes: boolean;
  serviceCities: Record<IndianCity, boolean>;
  disabledCategories: CategoryId[];
}

export interface IncomingMaterialLog {
  id: string;
  recyclerId: string;
  batchCode: string;
  supplierName: string;
  categoryId: CategoryId;
  weightKg: number;
  unitPrice: number;
  totalValue: number;
  receivedDate: string;
  grade: 'A — Refurbish' | 'B — Component Harvest' | 'C — Smelt / Recover';
  status: 'inspected' | 'in_sorting' | 'processed';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'error';
}
