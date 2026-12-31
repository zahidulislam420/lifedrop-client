import type {
  BloodGroup,
  RequestStatus,
  UserRole,
  UserStatus,
} from "./constants";

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export interface PublicDonor {
  id: string;
  name: string;
  avatar: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  role: UserRole;
}

export interface RequestRequester {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

export interface RequestPerson {
  id: string;
  name: string;
  email: string;
}

export interface DonationRequest {
  id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: RequestStatus;
  requester: RequestRequester;
  donor: RequestPerson | null;
  createdAt: string;
  updatedAt: string;
}

/** Public list item: limited fields, no email/address. */
export interface PublicRequest {
  id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: RequestStatus;
  requester: { name: string; avatar: string };
  donor: { name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface Funding {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  transactionId: string;
  status: string;
  date: string;
}

export interface FundingList extends Paginated<Funding> {
  totalAmount: number;
  currency: string;
}

export interface FundingCheckoutResponse {
  mode: "demo" | "stripe";
  url?: string;
  funding?: Funding;
}

export interface ChartPoint {
  label: string;
  count: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalDonors: number;
  totalFunding: number;
  currency: string;
  totalRequests: number;
  requestsByStatus: Record<RequestStatus, number>;
  chart: {
    daily: ChartPoint[];
    weekly: ChartPoint[];
    monthly: ChartPoint[];
  };
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  reply: string;
  provider: "anthropic" | "openai" | "knowledge-base";
}

export interface RequestPayload {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
}
