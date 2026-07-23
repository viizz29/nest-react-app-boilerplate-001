import { createContext, useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { getProfileApi, logoutApi, type UserProfileInfo } from "@/api/auth-api";
import { useQuery } from "@tanstack/react-query";

type AuthContextType = {
  user: UserProfileInfo | null;
  isAuthenticated: boolean;
  isAuthReady: boolean;
  logout: () => void;
  updateProfile: (profile: UserProfileInfo) => void;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfileInfo | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);


  const updateProfile = useCallback((profile: UserProfileInfo) => {
    setUser((prev) => (prev ? { ...prev, ...profile } : null));
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
      // Ignore logout errors
    }
    setUser(null);
  }, []);

  const { data: profileInfo, isFetched } = useQuery({
    queryKey: ['user-profile'],
    queryFn: () => getProfileApi(),
    retry: false,
  });


  useEffect(() => {

    if (isFetched) {
      if (profileInfo) {
        console.log(profileInfo);
        setUser(profileInfo);
      } else {
        setUser(null);
      }
      setIsAuthReady(true);
    }


  }, [profileInfo, isFetched]);

  return (
    isAuthReady ? (
      <AuthContext.Provider
        value={{
          user,
          isAuthenticated: !!user,
          isAuthReady,
          logout,
          updateProfile,
        }}
      >
        {children}
      </AuthContext.Provider>
    ) : (
      <div>Checking login info ...</div>
    )
  );
};
