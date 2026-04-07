import { addVehicle, updateVehicle } from "@/api/apiService";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useApp } from "../AppContext";

export default function VehicleModal() {
  const { vehicle } = useLocalSearchParams();
  const parsed = vehicle ? JSON.parse(vehicle as string) : null;
  const { refreshVehicles } = useApp();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    id: null,
    name: "",
    payload: "",
    height: "",
    weight: "",
    width: "",
    bedTip: "none",
    baseCost: "",
  });

  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [vehicleImages, setVehicleImages] = useState<string[]>([]);

  useEffect(() => {
    if (parsed) {
      setForm(parsed);
      setCoverImage(parsed.coverImage?.url || null);
      setVehicleImages(parsed.images?.map((i: any) => i.url) || []);
    }
  }, []);

  const pickImage = async (multiple = false, isCover = false) => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: multiple,
      quality: 0.8,
    });

    if (!res.canceled) {
      if (isCover) {
        setCoverImage(res.assets[0].uri);
      } else {
        setVehicleImages((prev) => [...prev, ...res.assets.map((a) => a.uri)]);
      }
    }
  };

  const saveVehicle = async () => {
    try {
      setLoading(true);
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (key !== "id") formData.append(key, String(value));
      });

      formData.append("slug", form.name);

      if (!form.id && coverImage) {
        const response = await fetch(coverImage);
        const blob = await response.blob();
        const file = new File([blob], "cover.jpg", {
          type: blob.type || "image/jpeg",
        });
        formData.append("coverImage", file);
      }

      vehicleImages.forEach((img, index) => {
        formData.append("images", {
          uri: img,
          name: `vehicle_${index}.jpg`,
          type: "image/jpeg",
        } as any);
      });

      if (!form.id) {
        await addVehicle(formData);
      } else {
        await updateVehicle(form.id, formData);
      }

      refreshVehicles();
      router.back();
    } catch (err) {
      console.log("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#f8fafc" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* HEADER */}
      <View
        style={{
          paddingTop: 50,
          paddingBottom: 16,
          paddingHorizontal: 20,
          backgroundColor: "#ffffff",
          borderBottomWidth: 1,
          borderColor: "#e5e7eb",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: "700" }}>
          {parsed ? "Edit Vehicle" : "Add Vehicle"}
        </Text>

        <TouchableOpacity onPress={router.back}>
          <Text style={{ color: "#9b3b36", fontWeight: "600" }}>Close</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        <FormSection title="Vehicle Details">
          <Input
            label="Vehicle Name"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
          />
          <Input
            label="Payload (T)"
            value={form.payload}
            onChange={(v) => setForm({ ...form, payload: v })}
            keyboardType="numeric"
          />
          <Input
            label="Height (M)"
            value={form.height}
            onChange={(v) => setForm({ ...form, height: v })}
            keyboardType="numeric"
          />
          <Input
            label="Weight (T)"
            value={form.weight}
            onChange={(v) => setForm({ ...form, weight: v })}
            keyboardType="numeric"
          />
          <Input
            label="Width (M)"
            value={form.width}
            onChange={(v) => setForm({ ...form, width: v })}
            keyboardType="numeric"
          />
          <Input
            label="Bed Tip"
            value={form.bedTip}
            onChange={(v) => setForm({ ...form, bedTip: v })}
          />
          <Input
            label="Base Cost (£)"
            value={form.baseCost}
            onChange={(v) => setForm({ ...form, baseCost: v })}
            keyboardType="numeric"
          />
        </FormSection>

        {!form.id && (
          <>
            <FormSection title="Cover Image">
              <UploadButton
                label="Upload Cover Image"
                onPress={() => pickImage(false, true)}
              />
              {coverImage && (
                <Image source={{ uri: coverImage }} style={previewImage} />
              )}
            </FormSection>

            <FormSection title="Vehicle Gallery">
              <UploadButton
                label="Upload Vehicle Images"
                onPress={() => pickImage(true)}
              />
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {vehicleImages.map((img, i) => (
                  <Image key={i} source={{ uri: img }} style={thumb} />
                ))}
              </View>
            </FormSection>
          </>
        )}
      </ScrollView>

      {/* BOTTOM ACTION BAR */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          width: "100%",
          backgroundColor: "#ffffff",
          padding: 20,
          borderTopWidth: 1,
          borderColor: "#e5e7eb",
        }}
      >
        <TouchableOpacity
          style={{
            backgroundColor: "#9b3b36",
            paddingVertical: 16,
            borderRadius: 14,
            alignItems: "center",
          }}
          onPress={saveVehicle}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16 }}>
              {parsed ? "Update Vehicle" : "Create Vehicle"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

/* ---------- UI COMPONENTS ---------- */

function FormSection({ title, children }: any) {
  return (
    <View
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 16,
        padding: 18,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
      }}
    >
      <Text style={{ fontSize: 16, fontWeight: "700", marginBottom: 14 }}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function UploadButton({ label, onPress }: any) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: "#d1d5db",
        borderRadius: 14,
        paddingVertical: 28,
        alignItems: "center",
        marginBottom: 16,
      }}
    >
      <Text style={{ fontWeight: "600" }}>{label}</Text>
    </TouchableOpacity>
  );
}

function Input({ label, value, onChange, keyboardType = "default" }: any) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ marginBottom: 6, fontWeight: "500" }}>{label}</Text>
      <TextInput
        value={value}
        keyboardType={keyboardType}
        onChangeText={onChange}
        style={{
          borderWidth: 1,
          borderColor: "#e5e7eb",
          borderRadius: 12,
          padding: 14,
          backgroundColor: "#f9fafb",
        }}
      />
    </View>
  );
}

/* ---------- STYLES ---------- */

const previewImage = {
  width: "100%",
  height: 220,
  borderRadius: 14,
  marginBottom: 16,
};

const thumb = {
  width: 90,
  height: 90,
  borderRadius: 12,
};
