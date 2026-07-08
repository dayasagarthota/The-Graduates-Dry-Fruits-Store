import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  isAuthModalOpen: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  openAuthModal: (onSuccessCallback?: () => void) => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to encode simulated JWT
const encodeMockJwt = (payload: Omit<User, "password">) => {
  try {
    return btoa(JSON.stringify({ ...payload, exp: Date.now() + 24 * 60 * 60 * 1000 }));
  } catch (e) {
    return "mock-jwt-token";
  }
};

// Helper to decode simulated JWT
const decodeMockJwt = (token: string): User | null => {
  try {
    const payload = JSON.parse(atob(token));
    if (payload.exp && payload.exp < Date.now()) {
      return null; // Expired
    }
    return { id: payload.id, name: payload.name, email: payload.email };
  } catch (e) {
    return null;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authSuccessCallback, setAuthSuccessCallback] = useState<(() => void) | undefined>(undefined);

  // Initialize from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem("auth_token");
    if (storedToken) {
      const decodedUser = decodeMockJwt(storedToken);
      if (decodedUser) {
        setUser(decodedUser);
        setToken(storedToken);
      } else {
        localStorage.removeItem("auth_token");
      }
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Get registered users from localStorage
    const usersRaw = localStorage.getItem("registered_users");
    const users = usersRaw ? JSON.parse(usersRaw) : [];

    // Find user
    const foundUser = users.find((u: Record<string, string>) => u.email === email && u.password === password);

    if (foundUser) {
      const loggedUser = { id: foundUser.id, name: foundUser.name, email: foundUser.email };
      const generatedToken = encodeMockJwt(loggedUser);

      setUser(loggedUser);
      setToken(generatedToken);
      localStorage.setItem("auth_token", generatedToken);
      
      toast.success(`Welcome back, ${foundUser.name}!`);
      setIsAuthModalOpen(false);

      if (authSuccessCallback) {
        authSuccessCallback();
        setAuthSuccessCallback(undefined);
      }
      return true;
    } else {
      toast.error("Invalid email or password");
      return false;
    }
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const usersRaw = localStorage.getItem("registered_users");
    const users = usersRaw ? JSON.parse(usersRaw) : [];

    // Check if user already exists
    if (users.some((u: Record<string, string>) => u.email === email)) {
      toast.error("An account with this email already exists");
      return false;
    }

    const newUser = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      email,
      password, // In a real app we'd hash it, this is a simulated database in localStorage
    };

    users.push(newUser);
    localStorage.setItem("registered_users", JSON.stringify(users));

    const loggedUser = { id: newUser.id, name: newUser.name, email: newUser.email };
    const generatedToken = encodeMockJwt(loggedUser);

    setUser(loggedUser);
    setToken(generatedToken);
    localStorage.setItem("auth_token", generatedToken);

    toast.success("Account created successfully!");
    setIsAuthModalOpen(false);

    if (authSuccessCallback) {
      authSuccessCallback();
      setAuthSuccessCallback(undefined);
    }
    return true;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("auth_token");
    toast.success("Logged out successfully");
  };

  const openAuthModal = (onSuccessCallback?: () => void) => {
    setAuthSuccessCallback(() => onSuccessCallback);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthSuccessCallback(undefined);
  };

  const isLoggedIn = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoggedIn,
        isAuthModalOpen,
        login,
        register,
        logout,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
