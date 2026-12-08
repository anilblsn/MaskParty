import type { IdentityId } from '@/constants/identity';

export type ApiIdentity = 'erkek' | 'kadin' | 'cift';

export type ApiUser = {
  id: string;
  username: string;
  phone: string;
  identity: ApiIdentity;
  about: string;
  createdAt: string;
};

export type AuthResponse = {
  message: string;
  user: ApiUser;
  token: string;
};

export type UsersResponse = {
  count: number;
  users: ApiUser[];
};

export type ApiMessage = {
  id: string;
  from: string;
  to: string;
  text: string;
  read: boolean;
  createdAt: string;
};

export type Conversation = {
  user: ApiUser;
  lastMessage: ApiMessage;
};

export type ConversationsResponse = {
  count: number;
  conversations: Conversation[];
};

export type ChatResponse = {
  user: ApiUser;
  count: number;
  messages: ApiMessage[];
};

export type UserResponse = {
  user: ApiUser;
};

export type ApiVisit = {
  id: string;
  visitor: ApiUser;
  visited?: ApiUser;
  visitCount: number;
  visitedAt: string;
};

export type VisitsResponse = {
  count: number;
  visits: ApiVisit[];
};

export type VisitResponse = {
  message: string;
  visit: ApiVisit;
};

export type ApiErrorBody = {
  error?: string;
  message?: string;
};

const IDENTITY_TO_API: Record<IdentityId, ApiIdentity> = {
  male: 'erkek',
  female: 'kadin',
  couple: 'cift',
};

const IDENTITY_FROM_API: Record<ApiIdentity, IdentityId> = {
  erkek: 'male',
  kadin: 'female',
  cift: 'couple',
};

export function toApiIdentity(identity: IdentityId): ApiIdentity {
  return IDENTITY_TO_API[identity];
}

export function fromApiIdentity(identity: ApiIdentity | string): IdentityId {
  if (identity in IDENTITY_FROM_API) {
    return IDENTITY_FROM_API[identity as ApiIdentity];
  }
  return 'male';
}

/** UI 10 haneli (5XXXXXXXXX) -> API 0555... formatı */
export function toApiPhone(digits: string): string {
  const cleaned = digits.replace(/\D/g, '');
  if (cleaned.startsWith('0')) return cleaned;
  if (cleaned.length === 10) return `0${cleaned}`;
  return cleaned;
}
