import { API_BASE_URL } from '@/constants/api';
import type {
  ApiErrorBody,
  ApiUser,
  AuthResponse,
  ChatResponse,
  ConversationsResponse,
  UserResponse,
  UsersResponse,
  VisitResponse,
  VisitsResponse,
} from '@/services/api-types';
import { getStoredToken } from '@/services/auth-storage';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  token?: string | null;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (options.auth !== false) {
    const token = options.token ?? (await getStoredToken());
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Sunucuya bağlanılamadı. İnternet bağlantını kontrol et.');
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }

  if (!response.ok) {
    const errorBody = data as ApiErrorBody | null;
    throw new ApiError(
      response.status,
      errorBody?.error || errorBody?.message || `İstek başarısız (${response.status})`,
    );
  }

  return data as T;
}

export async function registerUser(input: {
  username: string;
  phone: string;
  identity: string;
}): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: input,
    auth: false,
  });
}

export async function loginUser(phone: string): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: { phone },
    auth: false,
  });
}

export async function getUsers(): Promise<UsersResponse> {
  return request<UsersResponse>('/users', { auth: false });
}

export async function getUserById(userId: string): Promise<UserResponse> {
  return request<UserResponse>(`/users/${userId}`, { auth: false });
}

export async function getVisits(): Promise<VisitsResponse> {
  return request<VisitsResponse>('/visits');
}

export async function recordVisit(userId: string): Promise<VisitResponse> {
  return request<VisitResponse>(`/visits/${userId}`, { method: 'POST' });
}

export async function updateAbout(about: string): Promise<{ message: string; user: ApiUser }> {
  return request('/users/me', {
    method: 'PATCH',
    body: { about },
  });
}

export async function deleteAccount(): Promise<{ message: string }> {
  return request('/users/me', { method: 'DELETE' });
}

export async function getConversations(): Promise<ConversationsResponse> {
  return request<ConversationsResponse>('/messages');
}

export async function getChatWithUser(userId: string): Promise<ChatResponse> {
  return request<ChatResponse>(`/messages/${userId}`);
}
