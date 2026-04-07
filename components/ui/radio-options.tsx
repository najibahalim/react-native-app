import { StyleSheet, Text, View } from "react-native";
import { RadioButton } from "react-native-paper";

export const YesNoOption = ({ label, value, onChange }: any) => {
  return (
    <View style={styles.radioGroup}>
      <Text style={styles.radioLabel}>{label}</Text>

      <View style={styles.radioRow}>
        <View style={styles.radioItem}>
          <RadioButton
            value="yes"
            status={value ? "checked" : "unchecked"}
            onPress={() => onChange(true)}
            color="#a94442"
          />
          <Text>Yes</Text>
        </View>

        <View style={styles.radioItem}>
          <RadioButton
            value="no"
            status={!value ? "checked" : "unchecked"}
            onPress={() => onChange(false)}
            color="#a94442"
          />
          <Text>No</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
    radioGroup: {
  marginBottom: 16,
},

radioLabel: {
  fontSize: 14,
  marginBottom: 6,
  color: "#666",
},

radioRow: {
  flexDirection: "row",
  gap: 30,
},

radioItem: {
  flexDirection: "row",
  alignItems: "center",
},
})