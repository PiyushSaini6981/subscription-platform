// User Types
export type UserRole = "admin" | "creator" | "subscriber";

export interface User {
  id: string;
  name: string;
  age: number;
  email: string;
  role: UserRole;
}

// Content Types
export type ContentType = "video" | "article" | "course" | "other";

export interface Content {
  _id: string;
  title: string;
  description?: string;
  creator: User | { _id: string; name: string; email: string };
  type: ContentType;
  url?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Subscription Types
export type PlanType = "monthly" | "yearly";

export interface Subscription {
  _id: string;
  subscriber: User | { _id: string; name: string; email: string };
  creator: User | { _id: string; name: string; email: string };
  planType: PlanType;
  startDate: string;
  expiryDate: string;
  isActive: boolean;
  isValid?: boolean;
  daysRemaining?: number;
  createdAt?: string;
  updatedAt?: string;
}

// API Response Types
export interface AuthResponse {
  message?: string;
  token: string;
  user: User;
}

export interface ApiResponse<T = any> {
  message?: string;
  data?: T;
  error?: string;
}

export interface ContentListResponse {
  contents: Content[];
}

export interface ContentResponse {
  content: Content;
}

export interface UserListResponse {
  users?: User[];
  creators?: User[];
}

export interface UserResponse {
  user: User;
}

export interface SubscriptionListResponse {
  subscriptions: Subscription[];
}

export interface SubscriptionResponse {
  subscription: Subscription;
}

// Form Types
export interface SignupFormData {
  name: string;
  age: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface ContentFormData {
  title: string;
  description: string;
  type: ContentType;
  url: string;
  isActive: boolean;
}

export interface SubscribeFormData {
  creatorId: string;
  planType: PlanType;
}
