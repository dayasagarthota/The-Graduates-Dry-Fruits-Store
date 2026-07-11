import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AdminAuthContextType {
  adminUser: AdminUser | null;
  adminToken: string | null;
  isAdminLoggedIn: boolean;
  loginAdmin: (email: string, password: string, rememberMe: boolean) => Promise<boolean>;
  logoutAdmin: () => void;
  updateAdminProfile: (name: string, email: string) => Promise<boolean>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

const encodeAdminMockJwt = (payload: Omit<AdminUser, "password">) => {
  try {
    return btoa(JSON.stringify({ ...payload, exp: Date.now() + 12 * 60 * 60 * 1000 }));
  } catch (e) {
    return "mock-admin-jwt-token";
  }
};

const decodeAdminMockJwt = (token: string): AdminUser | null => {
  try {
    const payload = JSON.parse(atob(token));
    if (payload.exp && payload.exp < Date.now()) {
      return null;
    }
    return { id: payload.id, name: payload.name, email: payload.email, role: payload.role };
  } catch (e) {
    return null;
  }
};

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("admin_token") || sessionStorage.getItem("admin_token");
    if (storedToken) {
      const decoded = decodeAdminMockJwt(storedToken);
      if (decoded) {
        setAdminUser(decoded);
        setAdminToken(storedToken);
      } else {
        localStorage.removeItem("admin_token");
        sessionStorage.removeItem("admin_token");
      }
    }
  }, []);

  const loginAdmin = async (email: string, password: string, rememberMe: boolean): Promise<boolean> => {
    // Simulated delay for Spring Boot REST API
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Default admin login credentials
    if (email === "admin@graduates.com" && password === "admin123") {
      const mockPayload: AdminUser = {
        id: "ADM-001",
        name: "Bhaviri Ganesh",
        email: "admin@graduates.com",
        role: "SUPER_ADMIN",
      };
      const token = encodeAdminMockJwt(mockPayload);
      setAdminUser(mockPayload);
      setAdminToken(token);

      if (rememberMe) {
        localStorage.setItem("admin_token", token);
      } else {
        sessionStorage.setItem("admin_token", token);
      }

      toast.success("Welcome back, Administrator!");
      return true;
    } else {
      toast.error("Invalid administrator credentials");
      return false;
    }
  };

  const logoutAdmin = () => {
    setAdminUser(null);
    setAdminToken(null);
    localStorage.removeItem("admin_token");
    sessionStorage.removeItem("admin_token");
    toast.info("Logged out from admin panel");
  };

  const updateAdminProfile = async (name: string, email: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (adminUser) {
      const updatedUser = { ...adminUser, name, email };
      setAdminUser(updatedUser);
      const newToken = encodeAdminMockJwt(updatedUser);
      setAdminToken(newToken);
      if (localStorage.getItem("admin_token")) {
        localStorage.setItem("admin_token", newToken);
      } else {
        sessionStorage.setItem("admin_token", newToken);
      }
      toast.success("Profile updated successfully!");
      return true;
    }
    return false;
  };

  const isAdminLoggedIn = !!adminUser;

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        adminToken,
        isAdminLoggedIn,
        loginAdmin,
        logoutAdmin,
        updateAdminProfile,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
};
