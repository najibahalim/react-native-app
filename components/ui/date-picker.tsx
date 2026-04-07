import DateTimePicker from "@react-native-community/datetimepicker";
import moment from "moment";
import React, { useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface Props {
  label: string;
  value: string;
  onChange: (date: string) => void;
  minimumDate?: Date;
}

const AppDatePicker: React.FC<Props> = ({
  label,
  value,
  onChange,
  minimumDate,
}) => {
  const [show, setShow] = useState(false);
  // 🔹 WEB VERSION
  if (Platform.OS === "web") {
    return (
      <View>
        <Text style={[styles.floatingLabel, styles.floatingActive]}>
          {label}
        </Text>

        <input
          type="date"
          value={value ? moment(value).toISOString().split("T")[0] : ""}
          min={
            minimumDate ? minimumDate.toISOString().split("T")[0] : undefined
          }
          onChange={(e) => onChange(e.target.value)}
          style={{
            padding: 14,
            borderRadius: 8,
            border: "1px solid #ddd",
            marginBottom: 12,
          }}
        />
      </View>
    );
  }

  // 🔹 MOBILE VERSION
  return (
    <View>
      <TouchableOpacity style={styles.input} onPress={() => setShow(true)}>
        <Text style={{ color: value ? "#000" : "#999" }}>{value || label}</Text>
      </TouchableOpacity>

      {show && (
        <DateTimePicker
          value={value ? new Date(value) : new Date()}
          mode="date"
          display="default"
          minimumDate={minimumDate}
          onChange={(event, selectedDate) => {
            setShow(false);
            if (selectedDate) {
              const formatted = selectedDate.toISOString().split("T")[0];
              onChange(formatted);
            }
          }}
        />
      )}
    </View>
  );
};

export default AppDatePicker;

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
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
});
