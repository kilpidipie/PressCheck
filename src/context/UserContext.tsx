import React, { createContext, useContext, useState } from 'react';
import { getStoredUserName, saveUserName } from '../utils/storage';

interface UserContextValue {
  userName: string;
  setUserName: (name: string) => string;
}

const UserContext = createContext<UserContextValue | null>(null);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [userName, setUserNameState] = useState<string>(() => getStoredUserName());

  const setUserName = (name: string): string => {
    const saved = saveUserName(name);
    if (saved) {
      setUserNameState(saved);
    }
    return saved;
  };

  return (
    <UserContext.Provider value={{ userName, setUserName }}>
      {children}
    </UserContext.Provider>
  );
};

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUser must be used within UserProvider');
  }
  return ctx;
}
