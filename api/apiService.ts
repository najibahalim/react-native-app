import api from "@/api"; // Import the Axios instance
import { Linking } from "react-native";

export const getBookings = async () => {
  try {
    const res = await api.get("/bookings?upcoming=true");
    return res.data.data;
  } catch (err) {
    console.error("API error:", err);
  }
};

export const getMe = async () => {
  try {
    const res = await api.get("/users/me");
    return res.data.data;
  } catch (err) {
    showError(err);
  }
};

export const fetchVehicles = async () => {
  try {
    const res = await api.get("vehicles");
    return res.data.data;
  } catch (error) {
    console.error("Failed to fetch vehicles:", error);
    throw error;
  }
};
export const addVehicle = async (data: FormData) => {
  return api.post("/vehicles", data);
};

export const updateVehicle = async (id: string, data: FormData) => {
  return api.patch(`/vehicles/${id}`, data);
};

export const fetchBookings = async () => {
  const res = await api.get("/bookings");
  return res.data.data.bookings;
};

export const addServiceBooking = async (data: FormData) => {
  return api.post("/serviceBookings", data);
};

export const updateServiceBooking = async (id: string, data: FormData) => {
  return api.patch(`/serviceBookings/${id}`, data);
};


export const addRentalBooking = async (data: FormData) => {
  return api.post("/rentalBookings", data);
};

export const updateRentalBooking = async (id: string, data: FormData) => {
  return api.patch(`/rentalBookings/${id}`, data);
};

export const fetchUsers = async () => {
  const res = await api.get("/users?role=user");
  return res.data.data.users;
};
// Fetch a single post
export const doLogin = async () => {
  try {
    const response = await api.get(
      `/auth/login?sourceUri=lgpapp://authcallback`,
    );
    console.log(response.data.data);
    Linking.openURL(response.data.data.oauthUrl);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Fetch a single post
export const doRedirect = async (idToken: string) => {
  try {
    const response = await api.get(
      `/auth/redirect?code=${idToken}&state=lgpapp://authcallback`,
    );

    console.log(response.data);
    return response.data;
  } catch (error) {
    showError(error);
    throw error;
  }
};

const showError = (error: any) => {
  // Basic info
  console.log("❌ Axios error message:", error.message);
  console.log("❌ Axios status code:", error.response?.status);

  // Full response data (most important!)
  if (error.response?.data) {
    console.log(
      "📦 Server response body:",
      JSON.stringify(error.response.data, null, 2),
    );
  } else {
    console.log("⚠️ No response body returned.");
  }

  // Entire response (for deeper inspection)
  console.log("🔍 Full error object:", JSON.stringify(error, null, 2));
};
