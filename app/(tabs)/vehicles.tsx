import { useApp } from "@/app/AppContext";
import { router } from "expo-router";
import { useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

export default function VehiclesScreen() {
  const { vehicles, loadingVehicles, refreshVehicles } = useApp();
  const { width } = useWindowDimensions();

  useEffect(() => {
    refreshVehicles();
  }, []);

  // 📱 Responsive columns
  const getColumns = () => {
    if (width >= 1100) return 3; // desktop
    if (width >= 768) return 2; // tablet
    return 1; // mobile
  };

  const numColumns = getColumns();

  if (loadingVehicles) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      {/* HEADER */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 10,
        }}
      >
        <Text
          style={{
            fontSize: 30,
            fontWeight: "800",
            color: "#111827",
          }}
        >
          Vehicles
        </Text>

        <TouchableOpacity
          onPress={() => router.push("/vehicles/modal")}
          style={{
            marginTop: 12,
            backgroundColor: "#9b3b36",
            paddingVertical: 14,
            borderRadius: 14,
            alignItems: "center",
            shadowColor: "#000",
            shadowOpacity: 0.15,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "700", fontSize: 15 }}>
            + Create New Vehicle
          </Text>
        </TouchableOpacity>
      </View>

      {/* VEHICLE GRID */}
      <FlatList
        data={vehicles}
        numColumns={numColumns}
        key={numColumns}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 40,
        }}
        columnWrapperStyle={
          numColumns > 1
            ? { justifyContent: "space-between", marginBottom: 16 }
            : undefined
        }
        renderItem={({ item }) => <VehicleCard item={item} />}
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

function VehicleCard({ item }: { item: any }) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#ffffff",
        borderRadius: 20,
        marginBottom: 16,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 5,
      }}
    >
      {/* IMAGE */}
      <View style={{ position: "relative" }}>
        <Image
          source={{ uri: item.coverImage?.url }}
          resizeMode="cover"
          style={{
            width: "100%",
            height: 190,
          }}
        />

        {/* PRICE BADGE */}
        <View
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            backgroundColor: "#9b3b36",
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderRadius: 30,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>
            £{item.baseCost}
          </Text>
        </View>
      </View>

      {/* CONTENT */}
      <View style={{ padding: 18 }}>
        <Text
          numberOfLines={1}
          style={{
            fontSize: 20,
            fontWeight: "700",
            color: "#111827",
            marginBottom: 14,
            textTransform: "capitalize",
          }}
        >
          {item.name}
        </Text>

        {/* SPEC GRID */}
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
            marginBottom: 18,
          }}
        >
          <Spec label="Weight" value={`${item.weight} T`} />
          <Spec label="Width" value={`${item.width} M`} />
          <Spec label="Height" value={`${item.height} M`} />
          <Spec label="Payload" value={`${item.payload}`} />
        </View>

        {/* BUTTON */}
        <TouchableOpacity
          onPress={() =>
            router.push({
              pathname: "/vehicles/modal",
              params: { vehicle: JSON.stringify(item) },
            })
          }
          style={{
            backgroundColor: "#111827",
            paddingVertical: 14,
            borderRadius: 14,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "600", fontSize: 15 }}>
            View / Edit
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        width: "48%",
        backgroundColor: "#f1f5f9",
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 12,
        marginBottom: 10,
      }}
    >
      <Text style={{ fontSize: 12, color: "#6b7280" }}>{label}</Text>
      <Text
        style={{
          fontSize: 15,
          fontWeight: "600",
          color: "#111827",
          marginTop: 2,
        }}
      >
        {value}
      </Text>
    </View>
  );
}
