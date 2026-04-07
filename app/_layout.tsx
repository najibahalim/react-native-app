import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { auth } from "@/config/firebase";
import { AuthProvider } from "@/hooks/use-auth";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Stack } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { AppProvider } from "./AppContext";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) return null;
  console.log("SecureStore keys:", Object.keys(SecureStore));
  console.log("user",user);
  return (

      <ThemeProvider value={DefaultTheme}>
            {/* // <SafeAreaView edges={["top"]} style={{ backgroundColor: "white" }}> */}
      {/* // <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}> */}
        <AuthProvider>
          <AppProvider>
                <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(auth)" />
    </Stack>
            {/* <Stack screenOptions={{ headerShown: false }}>
              {user ? (
                <>
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen
                    name="vehicles/modal"
                    options={{ presentation: "formSheet", title: "Vehicle" }}
                  />
                  <Stack.Screen
                    name="serviceBookings/modal"
                    options={{
                      presentation: "formSheet",
                      title: "ServiceBookings",
                    }}
                  />
                </>
              ) : (
                <>

                <Stack.Screen name="(auth)/login" />
                </>
              )}
               <Stack.Screen
                name="modal"
                options={{ presentation: "modal", title: "Modal" }}
              /> 
            </Stack> */}
            <StatusBar style="auto" />
          </AppProvider>
        </AuthProvider>
      </ThemeProvider>
  );
}
