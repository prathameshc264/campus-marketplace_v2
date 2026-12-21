import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import api, { TOKEN_STORAGE_KEY } from "../lib/api.js";

const AuthContext = createContext(null);

function getApiError(error) {
  if (error.response?.data?.error || error.response?.data?.message) {
    return error.response.data.error || error.response.data.message;
  }

  if (!error.response) {
    return "Could not reach the server. Check that the API is running, then try again.";
  }

  return "Something went wrong. Please try again.";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  useEffect(() => {
    let active = true;
    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);

    if (!token) {
      setStatus("unauthenticated");
      return () => {
        active = false;
      };
    }

    api
      .get("/auth/me")
      .then(({ data }) => {
        if (active) {
          setUser(data.user);
          setStatus("authenticated");
        }
      })
      .catch(() => {
        if (active) logout();
      });

    return () => {
      active = false;
    };
  }, [logout]);

  const login = useCallback(async (credentials) => {
    try {
      const { data } = await api.post("/auth/login", credentials);

      window.localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setUser(data.user);
      setStatus("authenticated");
      return data.user;
    } catch (error) {
      throw new Error(getApiError(error));
    }
  }, []);

  const register = useCallback(async (details) => {
    try {
      const { data } = await api.post("/auth/register", details);
      return data;
    } catch (error) {
      throw new Error(getApiError(error));
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      isLoading: status === "loading",
      isAuthenticated: status === "authenticated",
      login,
      register,
      logout,
    }),
    [user, status, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }

  return context;
}
