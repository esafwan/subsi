import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { auth, db } from '@/lib/frappe-sdk';
import { doctype } from '@/data/doctypes';

const HOME_URL = '/subsi';
const LOGIN_URL = '/login?redirect-to=';

interface User {
  name: string;
  full_name?: string;
  email?: string;
  user_image?: string;
}

interface UserContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserDetails = async (userId: string): Promise<User | null> => {
    try {
      const userDoc = await db.getDoc(doctype.User, userId);
      return {
        name: userDoc.name || userId,
        email: userDoc.email,
        full_name: userDoc.full_name || userDoc.name,
        user_image: userDoc.user_image,
      };
    } catch {
      return { name: userId, full_name: userId };
    }
  };

  const checkAuth = async () => {
    try {
      setIsLoading(true);
      const loggedUserId = await auth.getLoggedInUser();
      if (loggedUserId) {
        const userDetails = await fetchUserDetails(loggedUserId);
        setUser(userDetails);
      } else {
        setUser(null);
        window.location.href = `${LOGIN_URL}${encodeURIComponent(HOME_URL)}#login`;
      }
    } catch {
      setUser(null);
      window.location.href = `${LOGIN_URL}${encodeURIComponent(HOME_URL)}#login`;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await auth.logout();
    setUser(null);
    window.location.href = `${LOGIN_URL}${encodeURIComponent(HOME_URL)}#login`;
  };

  useEffect(() => { checkAuth(); }, []);

  return (
    <UserContext.Provider value={{
      user, isLoading, isAuthenticated: !!user, logout, refreshUser: checkAuth,
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
