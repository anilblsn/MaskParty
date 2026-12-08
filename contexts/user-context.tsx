import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type { IdentityId } from '@/constants/identity';
import { ApiError, getUserById } from '@/services/api';
import type { ApiUser } from '@/services/api-types';
import { fromApiIdentity } from '@/services/api-types';
import {
  clearAuthSession,
  getStoredToken,
  getStoredUserJson,
  saveAuthSession,
} from '@/services/auth-storage';
import { connectSocket, disconnectSocket } from '@/services/socket';

export type AppUser = {
  id: string;
  username: string;
  phone: string;
  identity: IdentityId;
  about: string;
  createdAt: string;
};

type UserContextValue = {
  user: AppUser | null;
  token: string | null;
  isBootstrapping: boolean;
  setSession: (token: string, apiUser: ApiUser) => Promise<void>;
  updateLocalUser: (apiUser: ApiUser) => Promise<void>;
  signOut: () => Promise<void>;
};

const UserContext = createContext<UserContextValue | null>(null);

function toAppUser(apiUser: ApiUser): AppUser {
  return {
    id: apiUser.id,
    username: apiUser.username,
    phone: apiUser.phone,
    identity: fromApiIdentity(apiUser.identity),
    about: apiUser.about ?? '',
    createdAt: apiUser.createdAt,
  };
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        const [storedToken, storedUser] = await Promise.all([
          getStoredToken(),
          getStoredUserJson(),
        ]);

        if (!mounted) return;

        if (!storedToken || !storedUser) return;

        const cachedUser = JSON.parse(storedUser) as ApiUser;
        setToken(storedToken);
        setUser(toAppUser(cachedUser));
        connectSocket(storedToken);

        try {
          const fresh = await getUserById(cachedUser.id);
          if (!mounted) return;
          await saveAuthSession(storedToken, JSON.stringify(fresh.user));
          setUser(toAppUser(fresh.user));
        } catch (err) {
          if (err instanceof ApiError && (err.status === 401 || err.status === 404)) {
            disconnectSocket();
            await clearAuthSession();
            if (!mounted) return;
            setToken(null);
            setUser(null);
          }
        }
      } catch {
        await clearAuthSession();
      } finally {
        if (mounted) setIsBootstrapping(false);
      }
    }

    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  const setSession = useCallback(async (nextToken: string, apiUser: ApiUser) => {
    await saveAuthSession(nextToken, JSON.stringify(apiUser));
    setToken(nextToken);
    setUser(toAppUser(apiUser));
    connectSocket(nextToken);
  }, []);

  const updateLocalUser = useCallback(async (apiUser: ApiUser) => {
    const currentToken = await getStoredToken();
    if (currentToken) {
      await saveAuthSession(currentToken, JSON.stringify(apiUser));
    }
    setUser(toAppUser(apiUser));
  }, []);

  const signOut = useCallback(async () => {
    disconnectSocket();
    await clearAuthSession();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isBootstrapping,
      setSession,
      updateLocalUser,
      signOut,
    }),
    [user, token, isBootstrapping, setSession, updateLocalUser, signOut],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
}
