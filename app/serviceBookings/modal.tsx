import {
  addServiceBooking,
  fetchUsers,
  updateServiceBooking,
} from "@/api/apiService";
import AppDatePicker from "@/components/ui/date-picker";
import moment from "moment";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { launchImageLibrary } from "react-native-image-picker";
import { ProgressBar } from "react-native-paper";

const { width } = Dimensions.get("window");

interface Props {
  visible: boolean;
  onClose: () => void;
  booking: any;
}

const serviceOptions = [
  "machine routine service",
  "machinery repairs",
  "emergency repairs",
  "machine training",
  "simulator training",
  "contracting",
  "equipment hire",
  "miscellaneous",
];

const FloatingInput = ({ label, value, onChangeText, ...props }: any) => {
  const isActive = value && value.length > 0;

  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={[styles.floatingLabel, isActive && styles.floatingActive]}>
        {label}
      </Text>

      <TextInput
        style={styles.floatingInput}
        value={value}
        onChangeText={onChangeText}
        {...props}
      />
    </View>
  );
};

const initialState = {
  serviceType: "",
  startDate: "",
  endDate: "",
  vehicleType: "",
  chasisNumber: "",
  engineType: "",
  vehicleLocationUrl: "",
  note: "",
  customer: "",
};
const CreateBookingModal: React.FC<Props> = ({ visible, onClose, booking }) => {
  const [step, setStep] = useState(1);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [serviceDropdownVisible, setServiceDropdownVisible] = useState(false);
  const [showCustomerList, setShowCustomerList] = useState(false);

  const [form, setForm] = useState<any>(initialState);

  const [photos, setPhotos] = useState<any[]>([]);

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    setStep(1);
    if (booking) {
      setForm({
        ...booking,
      });
    } else {
      setForm(initialState);
    }
  }, [booking]);

  const loadUsers = async () => {
    const usersList = await fetchUsers();
    setUsers(usersList);
  };

  const handleChange = (key: string, value: any) => {
    setForm({ ...form, [key]: value });
  };

  const pickImages = () => {
    launchImageLibrary(
      { mediaType: "photo", selectionLimit: 5 },
      (response) => {
        if (!response.didCancel && response.assets) {
          setPhotos(response.assets);
        }
      },
    );
  };

  const submit = async () => {
    if (!form.customer) {
      Alert.alert("Customer required");
      return;
    }

    setLoading(true);

    const formData = new FormData();

    photos.forEach((photo, index) => {
      formData.append("photos", {
        uri: photo.uri,
        type: photo.type || "image/jpeg",
        name: photo.fileName || `photo_${index}.jpg`,
      } as any);
    });

    formData.append("bookingType", "Service");
    formData.append("serviceType", form.serviceType);
    formData.append("startDate", form.startDate);
    formData.append("endDate", form.endDate);
    formData.append("vehicleType", form.vehicleType);
    formData.append("chasisNumber", form.chasisNumber);
    formData.append("engineType", form.engineType);
    formData.append("vehicleLocation", form.vehicleLocationUrl);
    formData.append("note", form.note);
    formData.append("customer", form.customer._id);
    debugger;
    try {
      if (!booking) {
        await addServiceBooking(formData);
      } else {
        const payload = {
          ...form,
          startDate: moment(form.startDate).format("YYYY-MM-DD"),
          endDate: moment(form.endDate).format("YYYY-MM-DD"),
          customer: form.customer._id,
          vehicleLocation: JSON.stringify(form.vehicleLocation),
        };
        debugger;
        delete payload.photos;
        await updateServiceBooking(booking.id, payload);
      }

      Alert.alert("Booking Saved Successfully");
      onClose();
      setStep(1);
    } catch (err) {
      Alert.alert("Error saving booking");
    }

    setLoading(false);
  };

  return (
    <>
      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>
                {booking ? "Edit Service Booking" : "Add Service Booking"}
              </Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>
            {/* Progress */}
            <View style={{ marginBottom: 20 }}>
              <View style={{ height: 6, overflow: "hidden", borderRadius: 6 }}>
                <ProgressBar
                  progress={step / 3}
                  color="#a94442"
                  style={{ height: 8, borderRadius: 6 }}
                />
              </View>

              <View style={styles.stepLabels}>
                <Text style={step === 1 ? styles.activeStep : styles.stepText}>
                  Booking
                </Text>
                <Text style={step === 2 ? styles.activeStep : styles.stepText}>
                  Customer
                </Text>
                <Text style={step === 3 ? styles.activeStep : styles.stepText}>
                  Photos
                </Text>
              </View>
            </View>

            <ScrollView contentContainerStyle={{ marginTop: 8 }}>
              {/* STEP 1 */}
              {step === 1 && (
                <>
                  <TouchableOpacity
                    style={styles.input}
                    onPress={() =>
                      setServiceDropdownVisible(!serviceDropdownVisible)
                    }
                  >
                    <Text style={[styles.floatingLabel, styles.floatingActive]}>
                      Service Type
                    </Text>
                    <Text style={{ color: form.serviceType ? "#000" : "#999" }}>
                      {form.serviceType || "Select Service Type"}
                    </Text>
                  </TouchableOpacity>

                  <AppDatePicker
                    label="Start Date"
                    value={form.startDate}
                    onChange={(d) => handleChange("startDate", d)}
                  />

                  <AppDatePicker
                    label="End Date"
                    value={form.endDate}
                    onChange={(d) => handleChange("endDate", d)}
                  />

                  <FloatingInput
                    label="Vehicle Type"
                    value={form.vehicleType}
                    onChangeText={(t: string) => handleChange("vehicleType", t)}
                  />

                  <FloatingInput
                    label="Chasis Number"
                    value={form.chasisNumber}
                    onChangeText={(t: string) =>
                      handleChange("chasisNumber", t)
                    }
                  />

                  <FloatingInput
                    label="Engine Type"
                    value={form.engineType}
                    onChangeText={(t: string) => handleChange("engineType", t)}
                  />

                  {!booking && (
                    <FloatingInput
                      label="Vehicle Location (Google Maps URL)"
                      value={form.vehicleLocationUrl}
                      onChangeText={(t: string) =>
                        handleChange("vehicleLocationUrl", t)
                      }
                    />
                  )}
                </>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <>
                  <TouchableOpacity
                    style={styles.input}
                    disabled={booking}
                    onPress={() => setShowCustomerList(!showCustomerList)}
                  >
                    <Text style={[styles.floatingLabel, styles.floatingActive,{
                     color: form.customer && !booking ? "#000" : "#999"}]}>
                      Customer
                    </Text>
                    <Text style={{ color: form.customer && !booking ? "#000" : "#999" }}>
                      {form.customer?.name || "Select Customer"}
                    </Text>
                  </TouchableOpacity>

                  {showCustomerList && (
                    <View style={styles.inlineDropdown}>
                      <ScrollView style={{ maxHeight: 200 }}>
                        {users.map((item: any, index) => (
                          <TouchableOpacity
                            key={index}
                            style={styles.dropdownItem}
                            onPress={() => {
                              handleChange("customer", item);
                              setShowCustomerList(false);
                            }}
                          >
                            <Text style={{ fontWeight: "500" }}>
                              {item.name}
                            </Text>
                            <Text style={{ fontSize: 12, color: "#666" }}>
                              {item.email}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  )}

                  <FloatingInput
                    label="Additional Notes"
                    value={form.note}
                    onChangeText={(t: string) => handleChange("note", t)}
                  />
                </>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <>
                  <TouchableOpacity
                    style={styles.uploadBtn}
                    onPress={pickImages}
                  >
                    <Text style={{ color: "#fff" }}>Upload Photos</Text>
                  </TouchableOpacity>

                  <View style={styles.imageGrid}>
                    {photos.map((img, i) => (
                      <Image
                        key={i}
                        source={{ uri: img.uri }}
                        style={styles.image}
                      />
                    ))}
                  </View>
                </>
              )}
            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>
              {step === 1 ? (
                <TouchableOpacity onPress={onClose}>
                  <Text style={{ color: "#999" }}>Cancel</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={() => setStep(step - 1)}>
                  <Text>Back</Text>
                </TouchableOpacity>
              )}
              {step < 3 ? (
                <TouchableOpacity
                  style={styles.nextBtn}
                  onPress={() => setStep(step + 1)}
                >
                  <Text style={{ color: "#fff" }}>Next</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.nextBtn} onPress={submit}>
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={{ color: "#fff" }}>Submit</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
      <Modal visible={serviceDropdownVisible} transparent animationType="none">
        <TouchableOpacity
          style={styles.dropdownOverlay}
          onPress={() => setServiceDropdownVisible(false)}
        >
          <View style={styles.dropdownBox}>
            <ScrollView>
              {serviceOptions.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.dropdownItem}
                  onPress={() => {
                    handleChange("serviceType", item);
                    setServiceDropdownVisible(false);
                  }}
                >
                  <Text>{item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

export default CreateBookingModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: width * 0.95,
    maxHeight: "92%",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  closeIcon: {
    fontSize: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  floatingInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    paddingTop: 18,
  },
  floatingLabel: {
    position: "absolute",
    left: 12,
    top: 14,
    fontSize: 14,
    color: "#999",
    backgroundColor: "#fff",
    paddingHorizontal: 4,
  },
  floatingActive: {
    top: -8,
    fontSize: 12,
    color: "black",
  },
  uploadBtn: {
    backgroundColor: "#a94442",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 15,
  },
  nextBtn: {
    backgroundColor: "#a94442",
    padding: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: "center",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  image: {
    width: 80,
    height: 80,
    margin: 5,
    borderRadius: 8,
  },
  inlineDropdown: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginBottom: 12,
  },
  dropdownItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  stepLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },

  stepText: {
    fontSize: 12,
    color: "#999",
  },

  activeStep: {
    fontSize: 12,
    fontWeight: "600",
    color: "#a94442",
  },
  dropdownOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },

  dropdownBox: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 10,
    maxHeight: 350,
    paddingVertical: 10,
  },
});
