
export enum UserRole {
  ADMIN = 'ADMIN',
  CLIENT = 'CLIENT',
}

export interface User {
  id: string;
  name: string;
  email: string;
  whatsapp?: string;
  city?: string;
  role: UserRole;
  referralCode?: string; // Only for clients
  points: number;
  joinedDate: string; // ISO Date string
}

export enum ReferralStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface Referral {
  id: string;
  referrerId: string; // The existing client
  refereeName: string; // The new person signed up
  refereeEmail: string;
  status: ReferralStatus;
  date: string;
}

export interface Renewal {
  id: string;
  userId: string;
  date: string;
  pointsEarned: number;
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  cost: number;
  imageUrl: string;
}

export interface Redemption {
  id: string;
  userId: string;
  rewardId: string;
  rewardTitle: string;
  cost: number;
  date: string;
  status: 'PROCESSED' | 'PENDING';
}

export interface SystemConfig {
  pointsPerReferral: number;
  pointsPerRenewal: number;
}
