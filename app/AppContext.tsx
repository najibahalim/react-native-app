import { fetchVehicles } from "@/api/apiService";
import React, { createContext, useContext, useEffect, useState } from "react";

interface AppContextType {
  vehicles: any[];
  loadingVehicles: boolean;
  refreshVehicles: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);

  const refreshVehicles = async () => {
    try {
      setLoadingVehicles(true);
      const res = await fetchVehicles();
      setVehicles(res.vehicles || []);
    } catch (error) {
      console.log("Vehicle load error:", error);
    } finally {
      setLoadingVehicles(false);
    }
  };

  useEffect(() => {
    refreshVehicles();
  }, []);

  return (
    <AppContext.Provider
      value={{
        vehicles,
        loadingVehicles,
        refreshVehicles,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return context;
};

export default AppContext