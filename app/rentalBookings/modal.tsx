import {
  addRentalBooking,
  fetchUsers,
  updateRentalBooking,
} from "@/api/apiService";
import AppDatePicker from "@/components/ui/date-picker";
import { YesNoOption } from "@/components/ui/radio-options";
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
import { useApp } from "../AppContext";

const { width } = Dimensions.get("window");

interface Props {
  visible: boolean;
  onClose: () => void;
  booking: any;
}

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
  vehicle : null,
  startDate: "",
  endDate: "",
  optedForInsurance: false,
  optedForDriver: false,
  note: "",
  totalCost: 0,
  customer:"",
  imagesBeforeRenting: null
};
const ManageRentanlBookingModal: React.FC<Props> = ({ visible, onClose, booking }) => {
   const { vehicles, loadingVehicles, refreshVehicles } = useApp();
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
        vehicle: vehicles.find(x => x._id===booking.vehicleId)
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

  const totalCost = moment(form.endDate).diff(moment(form.startDate),'days') * form.vehicle?.baseCost ||0
  const submit = async () => {
    if (!form.customer) {
      Alert.alert("Customer required");
      return;
    }

    setLoading(true);

    const formData = new FormData();

    photos.forEach((photo, index) => {
      formData.append("imagesBeforeRenting", {
        uri: photo.uri,
        type: photo.type || "image/jpeg",
        name: photo.fileName || `photo_${index}.jpg`,
      } as any);
    });

    formData.append("bookingType", "Rental");
    // formData.append("serviceType", form.serviceType);
    formData.append("vehicleId", form.vehicle._id);
    formData.append("startDate", form.startDate);
    formData.append("endDate", form.endDate);
    formData.append("optedForInsurance", form.optedForInsurance);
    formData.append("optedForDriver", form.optedForDriver);
    formData.append("totalCost", totalCost.toString());
    formData.append("note", form.note);
    formData.append("customer", form.customer._id);
    debugger;
    try {
      if (!booking) {
        await addRentalBooking(formData);
      } else {
        const payload = {
          ...form,
          totalCost,
          optedForInsurance: form.optedForInsurance ? 'true' : 'false',
          optedForDriver: form.optedForDriver ? 'true' : 'false',
          startDate: moment(form.startDate).format("YYYY-MM-DD"),
          endDate: moment(form.endDate).format("YYYY-MM-DD"),
          customer: form.customer._id,
          vehicleId: form.vehicle._id,
        };
        debugger;
        delete payload.imagesBeforeRenting;
        delete payload.imagesAfterBooking;
        await updateRentalBooking(booking.id, payload);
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
                {booking ? "Edit Rental Booking" : "Add Rental Booking"}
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
                      Vehicle
                    </Text>
                    <Text style={{ color: form.vehicle ? "#000" : "#999" }}>
                      {form.vehicle?.name || "Select Vehicle"}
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

<YesNoOption
  label="Opted for Insurance"
  value={form.optedForInsurance}
  onChange={(val: string) => handleChange("optedForInsurance", val)}
/>

<YesNoOption
  label="Opted for Driver"
  value={form.optedForDriver}
  onChange={(val: string) => handleChange("optedForDriver", val)}
/>
<View style={styles.costContainer}>

  <View style={styles.costBlock}>
    <Text style={styles.costLabel}>Base Cost</Text>
    <Text style={styles.costValue}>€{form.vehicle?.baseCost || 0}</Text>
  </View>

  <View style={styles.costBlock}>
    <Text style={styles.costLabel}>Total Cost</Text>
    <Text style={styles.costValue}>€{totalCost || 0}</Text>
  </View>

</View>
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
              {vehicles.map((item: any, index: number) => (
                <TouchableOpacity
                  key={index}
                  style={styles.dropdownItem}
                  onPress={() => {
                    handleChange("vehicle", item);
                    setServiceDropdownVisible(false);
                  }}
                >
                  <Text>{item.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

export default ManageRentanlBookingModal;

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
  costContainer: {
  marginTop: 15,
},

costBlock: {
  marginBottom: 18,
},

costLabel: {
  fontSize: 14,
  color: "#6b7280",
  marginBottom: 6,
},

costValue: {
  fontSize: 34,
  fontWeight: "600",
  color: "#6b7280",
},
});
