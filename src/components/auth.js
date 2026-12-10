import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AUTH_KEY } from "./constants";
import api, { saveCsrfToken, clearCsrfToken } from "./api";

export const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY) || "null");
  } catch {
    return null;
  }
};

export const saveCurrentUser = (user) => {
  if (user) localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  else localStorage.removeItem(AUTH_KEY);
};

export const clearCurrentUser = () => localStorage.removeItem(AUTH_KEY);

export const isAuthenticated = () => !!getCurrentUser();

export const isAdminUser = () => getCurrentUser()?.role === "admin";

let sessionVerificationPromise = null;

export const getSessionUser = async () => {
  if (sessionVerificationPromise) return sessionVerificationPromise;

  sessionVerificationPromise = api
    .get("/api/me")
    .then(({ data }) => {
      const resolvedUser = data.user || data.admin;
      const userPayload = resolvedUser
        ? { ...resolvedUser, role: data.role }
        : null;

      if (data.csrf_token) saveCsrfToken(data.csrf_token);

      if (userPayload) saveCurrentUser(userPayload);
      else clearCurrentUser();

      return userPayload;
    })
    .catch((error) => {
      if (error.response?.status === 401) {
        clearCurrentUser();
        clearCsrfToken();
        return null;
      }

      return getCurrentUser();
    })
    .finally(() => {
      sessionVerificationPromise = null;
    });

  return sessionVerificationPromise;
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getCurrentUser());
  const [initializing, setInitializing] = useState(true);
  const hasStartedVerification = useRef(false);

  useEffect(() => {
    if (hasStartedVerification.current) return;
    hasStartedVerification.current = true;

    getSessionUser().then((verifiedUser) => {
      setUser(verifiedUser);
      setInitializing(false);
    });
  }, []);

  const setAuthUser = (nextUser) => {
    saveCurrentUser(nextUser);
    setUser(nextUser);
  };

  const logout = async () => {
    try {
      await api.post("/api/logout");
    } finally {
      clearCurrentUser();
      clearCsrfToken();
      setUser(null);
    }
  };

  const value = useMemo(
    () => ({
      user,
      initializing,
      setAuthUser,
      logout,
    }),
    [user, initializing],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const logout = async () => {
  try {
    await api.post("/api/logout");
  } finally {
    clearCurrentUser();
    clearCsrfToken();
  }
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
