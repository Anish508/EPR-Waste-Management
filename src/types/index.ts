export type UserRole = 
  | 'SUPER_ADMIN' 
  | 'COMPANY_ADMIN' 
  | 'COLLECTION_AGENCY' 
  | 'RECYCLER' 
  | 'COMPLIANCE_OFFICER';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  orgName?: string;
}

export interface MaterialMaster {
  id: string;
  name: string;
  code: string; // PET, HDPE, LDPE, PP, PVC, PS
  category: string;
  emissionFactor: number; // kg CO2 saved / kg
  recyclingFactor: number; // % yield
  description?: string;
}

export interface ProductSKU {
  id: string;
  name: string;
  sku: string;
  packagingMaterial: string;
  plasticWeightGrams: number;
  unitsSoldAnnual: number;
  totalPlasticKg: number;
}

export interface CollectionRecord {
  id: string;
  requestNumber: string;
  companyName: string;
  agencyName: string;
  materialCategory: string;
  weightKg: number;
  status: 'PENDING' | 'ACCEPTED' | 'IN_TRANSIT' | 'DELIVERED' | 'VERIFIED';
  gpsLocation: string;
  photos?: string;
  pickupAddress: string;
  targetDate: string;
  completedDate?: string;
}

export interface RecyclingRecord {
  id: string;
  collectionRequestNumber: string;
  recyclerName: string;
  receivedWeightKg: number;
  processedWeightKg: number;
  recoveryRatePercent: number;
  certificateNumber?: string;
  certificateUrl?: string;
  status: 'PROCESSING' | 'COMPLETED' | 'AUDITED';
  processedDate: string;
}

export interface EprComplianceSummary {
  companyName: string;
  eprRegNumber: string;
  annualTargetTons: number;
  totalPlasticIntroducedTons: number;
  wasteCollectedTons: number;
  wasteRecycledTons: number;
  recoveryRatePercent: number;
  compliancePercent: number;
  pendingComplianceTons: number;
}

export interface CarbonImpactSummary {
  totalCo2AvoidedKg: number;
  totalPlasticRecycledKg: number;
  estimatedCarbonCredits: number;
  materialBreakdown: {
    materialCode: string;
    weightRecycledKg: number;
    co2SavedKg: number;
  }[];
}
