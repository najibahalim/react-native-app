import { fetchBookings } from "@/api/apiService";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Image } from "expo-image";
import moment from "moment";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ManageRentanlBookingModal from "../rentalBookings/modal";
import CreateBookingModal from "../serviceBookings/modal";

export default function BookingsScreen() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalRentalVisible, setModalRentalVisible] = useState(false);
  const [booking, setBooking] = useState(null);
  const [filteredBookings, setFilteredBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [fromDate, setFromDate] = useState<Date | null>(
    moment().startOf("month").toDate(),
  );
  const [toDate, setToDate] = useState<Date | null>(
    moment().endOf("month").toDate(),
  );

  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const data = await fetchBookings();
      setBookings(data);
      setFilteredBookings(data);
    } catch (err) {
      console.log("Booking error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // 🔎 Filter logic
  useEffect(() => {
    if (!fromDate && !toDate) {
      setFilteredBookings(bookings);
      return;
    }

    const filtered = bookings.filter((b) => {
      const start = new Date(b.startDate);

      if (fromDate && start < fromDate) return false;
      if (toDate && start > toDate) return false;

      return true;
    });

    setFilteredBookings(filtered);
  }, [fromDate, toDate, bookings]);

  const viewDetails = (item: any) => {
    item.bookingType.toLowerCase() === 'service' ? setModalVisible(true) : setModalRentalVisible(true);
    setBooking(item);
  };
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "lightGray", padding: 16 }}>
      <Text style={{ fontSize: 28, fontWeight: "800", marginBottom: 16 }}>
        Bookings
      </Text>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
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
          + Create New Service Booking
        </Text>
      </TouchableOpacity>
  <TouchableOpacity
        onPress={() => setModalRentalVisible(true)}
        style={{
          marginTop: 12,
          borderColor: "#9b3b36",
          paddingVertical: 14,
          borderRadius: 14,
          alignItems: "center",
          shadowColor: "#000",
          shadowOpacity: 0.15,
          shadowRadius: 8,
          elevation: 4,
        }}
      >
        <Text style={{ color: "#9b3b36", fontWeight: "700", fontSize: 15 }}>
          + Create New Rental Booking
        </Text>
      </TouchableOpacity>
      {/* DATE FILTER */}
      <View
        style={{
          backgroundColor: "#fff",
          padding: 16,
          borderRadius: 14,
          marginTop: 16,
          marginBottom: 16,
          elevation: 3,
        }}
      >
        <Text style={{ fontWeight: "700", marginBottom: 10 }}>
          Filter by Date
        </Text>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <TouchableOpacity
            style={filterBtn}
            onPress={() => setShowFromPicker(true)}
          >
            <Text>
              {fromDate ? fromDate.toLocaleDateString() : "From Date"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={filterBtn}
            onPress={() => setShowToPicker(true)}
          >
            <Text>{toDate ? toDate.toLocaleDateString() : "To Date"}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[filterBtn, { backgroundColor: "#dc2626" }]}
            onPress={() => {
              setFromDate(null);
              setToDate(null);
            }}
          >
            <Text style={{ color: "#fff" }}>Clear</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* DATE PICKERS */}
      {showFromPicker && (
        <AppDatePicker
          date={fromDate || new Date()}
          setDate={(date: any) => {
            setShowFromPicker(false);
            if (date) setFromDate(date);
          }}
        />
      )}

      {showToPicker && (
        <AppDatePicker
          date={toDate || new Date()}
          mode="date"
          display="default"
          setDate={(date: any) => {
            setShowToPicker(false);
            if (date) setToDate(date);
          }}
        />
      )}

      {/* BOOKINGS LIST */}
      <FlatList
        data={filteredBookings}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadBookings();
            }}
          />
        }
        renderItem={({ item }) => (
          <BookingCard item={item} viewDetails={viewDetails} />
        )}
        contentContainerStyle={{ paddingBottom: 40 }}
      />

      {/* ✅ Modal Inside Same Page */}
      <CreateBookingModal
        visible={modalVisible}
        booking={booking}
        onClose={() => {
          loadBookings();
          setModalVisible(false);
          setBooking(null);
        }}
      />

       {/* ✅ Modal Inside Same Page */}
      <ManageRentanlBookingModal
        visible={modalRentalVisible}
        booking={booking}
        onClose={() => {
          loadBookings();
          setModalRentalVisible(false);
          setBooking(null);
        }}
      />
    </View>
  );
}

function BookingCard({ item, viewDetails }: { item: any; viewDetails: any }) {
  const isRental = item.bookingType === "Rental";

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Image
            source={{ uri: item.customer?.picture }}
            style={styles.avatar}
          />
          <View style={{ marginLeft: 10 }}>
            <Text style={styles.customerName}>{item.customer?.name}</Text>
            <Text style={styles.email}>{item.customer?.email}</Text>
          </View>
        </View>

        <TypeBadge type={item.bookingType} />
      </View>

      {/* Info */}
      <View style={styles.infoRow}>
        <Text style={styles.label}>Start</Text>
        <Text style={styles.value}>{formatDate(item.startDate)}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>End</Text>
        <Text style={styles.value}>{formatDate(item.endDate)}</Text>
      </View>

      {isRental && (
        <>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Total Cost</Text>
            <Text style={styles.value}>£{item.totalCost}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Insurance</Text>
            <Text style={styles.value}>
              {item.optedForInsurance ? "Yes" : "No"}
            </Text>
          </View>
        </>
      )}

      {!isRental && (
        <>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Service Type</Text>
            <Text style={styles.value}>{item.serviceType}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Vehicle</Text>
            <Text style={styles.value}>{item.vehicleType}</Text>
          </View>
        </>
      )}

      <TouchableOpacity
        style={styles.viewBtn}
        onPress={() => viewDetails(item)}
      >
        <Text style={{ color: "#fff", fontWeight: "600" }}>View Details</Text>
      </TouchableOpacity>
    </View>
  );
}

function TypeBadge({ type }: { type: string }) {
  const color = type === "Rental" ? "#2563eb" : "#16a34a";

  return (
    <View
      style={{
        backgroundColor: color,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
      }}
    >
      <Text style={{ color: "#fff", fontSize: 12, fontWeight: "700" }}>
        {type.toUpperCase()}
      </Text>
    </View>
  );
}

const filterBtn = {
  flex: 1,
  paddingVertical: 10,
  backgroundColor: "#e5e7eb",
  borderRadius: 10,
  alignItems: "center",
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  customerName: {
    fontWeight: "700",
    fontSize: 15,
  },
  email: {
    fontSize: 12,
    color: "#6b7280",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  label: {
    color: "#6b7280",
  },
  value: {
    fontWeight: "600",
  },
  viewBtn: {
    marginTop: 14,
    backgroundColor: "#111827",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
};

const AppDatePicker = ({ date, setDate }: any) => {
  if (Platform.OS === "web") {
    return (
      <input
        type="date"
        value={date.toISOString().split("T")[0]}
        onChange={(e) => setDate(new Date(e.target.value))}
      />
    );
  }

  return (
    <DateTimePicker
      value={date}
      mode="date"
      display="default"
      onChange={(event, selectedDate) => {
        if (selectedDate) setDate(selectedDate);
      }}
    />
  );
};
