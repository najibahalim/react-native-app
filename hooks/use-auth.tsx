// import AsyncStorage from "@react-native-async-storage/async-storage";
import { storage } from "@/config/storage";
import { router } from "expo-router";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

type AuthData = {
  idToken: string; // The JWT token
  scopes: string[]; // Array of granted scopes
  serverAuthCode: string | null; // May be null if not requested
  user: {
    email: string;
    familyName: string;
    givenName: string;
    id: string;
    name: string;
    picture: string;
  };
};
type AuthContextType = {
  authData: AuthData | null;
  login: (userData: AuthData) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

type Props = {
  children: ReactNode;
};

export const AuthProvider = ({ children }: Props) => {
  const [authData, setAuthData] = useState<AuthData | null>(null);

  // Save to storage
  const login = async (userData: AuthData) => {
      setAuthData(userData);
    try {
      await storage.set("authData", JSON.stringify(userData|| null));
    } catch (e) {
      console.error("Error saving auth data", e);
    }
  };

  // Remove from storage
  const logout = async () => {
    console.log('logout');
    router.replace("/login");

    setAuthData(null);
    try {
      // await SecureStore.deleteItemAsync("authData");
    } catch (e) {
      console.error("Error removing auth data", e);
    }
  };

  // Load on app start
  useEffect(() => {
    const loadAuthData = async () => {
      try {
        const stored = await storage.get("authData");
        if (stored) setAuthData(JSON.parse(stored));
      } catch (e) {
        console.error("Error loading auth data", e);
      }
    };
    loadAuthData();
  }, []);

  return (
    <AuthContext.Provider value={{ authData, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
