import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authDialog, setAuthDialog] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    api("/api/session")
      .then(({ user: sessionUser }) => setUser(sessionUser))
      .catch((error) => setToastMessage(error.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = window.setTimeout(() => setToastMessage(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const value = useMemo(() => ({
    user,
    setUser,
    loading,
    authDialog,
    toastMessage,
    openAuth: (mode = "login", destination = null) => setAuthDialog({ mode, destination }),
    closeAuth: () => setAuthDialog(null),
    toast: setToastMessage,
  }), [user, loading, authDialog, toastMessage]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
