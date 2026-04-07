import { router, Tabs } from "expo-router";
import React, { useEffect } from "react";

import { getMe } from "@/api/apiService";
import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/hooks/use-auth";
import { useColorScheme } from "@/hooks/use-color-scheme";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  const { authData, login, logout } = useAuth();

  useEffect(() => {
    fetchMe();
  }, []);

  const fetchMe = async () => {
    try {
    const data = await getMe();
    login(data);
    console.log("ME:", data);
    } catch (err) {
      router.navigate('/(auth)/login')
    }
  };

  return (
      <>  
      <View style={{ backgroundColor: "white", gap: 24,marginVertical:20 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            paddingHorizontal: 16,
            paddingLeft: 24,
            paddingVertical: 16,
            alignItems: "center",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
            <Image
              source={{ uri: authData?.user?.picture }} // your URL here
              style={styles.image}
              resizeMode="cover" // or "contain", "stretch", etc.
            />
            <Text style={{ fontSize: 18 }}>Hello, {authData?.user?.name}</Text>
          </View>
          <MaterialIcons
            name="logout"
            size={24}
            color="red"
            onPress={logout}
          />
        </View>
      </View>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors["light"].tint,
          headerShown: false,
          tabBarButton: HapticTab,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name="house.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="bookings"
          options={{
            title: "Bookings",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name="paperplane.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="vehicles"
          options={{
            title: "Vehicles",
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="local-shipping" size={26} color={color} />
            ),
          }}
        />
      </Tabs>
      </>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: 60, // must define width
    height: 60, // must define height
    borderRadius: 50,
  },
});
