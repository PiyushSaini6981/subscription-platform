import { Document } from "mongoose";

// User Types
export interface IUser extends Document {
  _id: string;
  name: string;
  age: number;
  email: string;
  password: string;
  role: "admin" | "creator" | "subscriber";
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IUserResponse {
  id: string;
  name: string;
  age: number;
  email: string;
  role: "admin" | "creator" | "subscriber";
}

// Content Types
export interface IContent extends Document {
  _id: string;
  title: string;
  description?: string;
  creator: string | IUser;
  type: "video" | "article" | "course" | "other";
  url?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IContentPopulated extends Omit<IContent, "creator"> {
  creator: IUserResponse;
}

// Subscription Types
export interface ISubscription extends Document {
  _id: string;
  subscriber: string | IUser;
  creator: string | IUser;
  planType: "monthly" | "yearly";
  startDate: Date;
  expiryDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  isValid(): boolean;
}

export interface ISubscriptionPopulated
  extends Omit<ISubscription, "subscriber" | "creator"> {
  subscriber: IUserResponse;
  creator: IUserResponse;
}

export interface ISubscriptionWithStatus extends ISubscriptionPopulated {
  isValid(): boolean;
  daysRemaining: number;
}

// Request Types
export interface AuthRequest {
  user?: IUser;
  subscription?: ISubscription;
}

// JWT Payload
export interface JWTPayload {
  userId: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  message?: string;
  data?: T;
  error?: string;
}

// Auth Types
export interface SignupBody {
  name: string;
  age: number;
  email: string;
  password: string;
  role?: "admin" | "creator" | "subscriber";
}

export interface LoginBody {
  email: string;
  password: string;
}

// Content Types
export interface CreateContentBody {
  title: string;
  description?: string;
  type?: "video" | "article" | "course" | "other";
  url?: string;
}

export interface UpdateContentBody {
  title?: string;
  description?: string;
  type?: "video" | "article" | "course" | "other";
  url?: string;
  isActive?: boolean;
}

// Subscription Types
export interface CreateSubscriptionBody {
  creatorId: string;
  planType: "monthly" | "yearly";
}

export interface RenewSubscriptionBody {
  planType: "monthly" | "yearly";
}
