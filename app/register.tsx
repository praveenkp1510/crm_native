import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Formik, FormikHelpers } from "formik";
import * as Yup from "yup";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import axios from "axios"; // 1. Import Axios
import { API_URL } from "../constants/Config"; // 2. Import Config

interface RegisterFormValues {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  mobile: string;
  address: string;
  employerName: string;
  dob: string;
  password: string;
  confirmPassword: string;
}

export default function RegisterScreen() {
  const [role, setRole] = useState<string>("Employee");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const router = useRouter();

  const RegisterSchema = Yup.object().shape({
    firstName: Yup.string().required("Required"),
    lastName: Yup.string().required("Required"),
    email: Yup.string().email("Invalid email").required("Required"),
    mobile: Yup.string()
      .matches(/^[0-9]{10}$/, "Must be 10 digits")
      .required("Required"),
    address: Yup.string().required("Required"),
    dob: Yup.string().required("Required"),
    password: Yup.string()
      .min(8, "Min 8 characters")
      .matches(/[A-Z]/, "Requires 1 Uppercase")
      .matches(/[a-z]/, "Requires 1 Lowercase")
      .matches(/[0-9]/, "Requires 1 Number")
      .matches(/[!@#$%^&*]/, "Requires 1 Special Character")
      .required("Required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password")], "Passwords must match")
      .required("Required"),
  });

  const handleRegister = async (
    values: RegisterFormValues,
    { setSubmitting }: FormikHelpers<RegisterFormValues>
  ) => {
    try {
      setSubmitting(true);
      
      // 3. Use Axios and central Config URL
      const response = await axios.post(`${API_URL}/auth/register`, {
        ...values,
        role: role,
      });

      if (response.data.success || response.status === 201) {
        Alert.alert("Success", "Account created successfully!", [
          { text: "Login Now", onPress: () => router.push("/") }
        ]);
      }
    } catch (error: any) {
      // 4. Handle specific "mail trigger" error or general errors
      const serverMessage = error.response?.data?.message || "Server unreachable";
      
      if (serverMessage === "Registration failed at mail trigger") {
        Alert.alert(
          "Account Created",
          "Registration successful, but we couldn't send the welcome email. You can try logging in.",
          [{ text: "OK", onPress: () => router.push("/") }]
        );
      } else {
        Alert.alert("Registration Error", serverMessage);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <Formik
          initialValues={{
            firstName: "",
            middleName: "",
            lastName: "",
            email: "",
            mobile: "",
            address: "",
            employerName: "",
            dob: "",
            password: "",
            confirmPassword: "",
          }}
          validationSchema={RegisterSchema}
          onSubmit={handleRegister}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue,
            values,
            errors,
            touched,
            isSubmitting,
          }) => (
            <ScrollView
              contentContainerStyle={styles.scrollContainer}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.header}>Create Account</Text>

              {[
                { label: "First Name", key: "firstName" },
                { label: "Middle Name", key: "middleName" },
                { label: "Last Name", key: "lastName" },
                { label: "Email Id", key: "email", autoCaps: "none", keyboard: "email-address" },
                { label: "Mobile Number", key: "mobile", keyboard: "numeric" },
                { label: "Address", key: "address" },
                { label: "Employer Name", key: "employerName" },
              ].map((f) => (
                <View key={f.key} style={styles.group}>
                  <Text style={styles.label}>{f.label}</Text>
                  <TextInput
                    style={styles.inputBox}
                    placeholder={`Enter ${f.label}`}
                    placeholderTextColor="#556677"
                    onChangeText={handleChange(f.key)}
                    onBlur={handleBlur(f.key)}
                    value={(values as any)[f.key]}
                    keyboardType={(f.keyboard as any) || "default"}
                    autoCapitalize={(f.autoCaps as any) || "words"}
                  />
                  {touched[f.key as keyof RegisterFormValues] &&
                    errors[f.key as keyof RegisterFormValues] && (
                      <Text style={styles.errorText}>
                        {errors[f.key as keyof RegisterFormValues]}
                      </Text>
                    )}
                </View>
              ))}

              {/* DATE OF BIRTH PICKER */}
              <View style={styles.group}>
                <Text style={styles.label}>Date of Birth</Text>
                <TouchableOpacity
                  style={styles.inputBox}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={{ color: values.dob ? "#FFF" : "#556677" }}>
                    {values.dob || "Select Date"}
                  </Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={values.dob ? new Date(values.dob) : new Date()}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={(event: DateTimePickerEvent, date?: Date) => {
                      setShowDatePicker(false);
                      if (date)
                        setFieldValue("dob", date.toISOString().split("T")[0]);
                    }}
                  />
                )}
                {touched.dob && errors.dob && (
                  <Text style={styles.errorText}>{errors.dob}</Text>
                )}
              </View>

              {/* PASSWORD FIELDS */}
              {[
                { label: "Password", key: "password" },
                { label: "Confirm Password", key: "confirmPassword" },
              ].map((p) => (
                <View key={p.key} style={styles.group}>
                  <Text style={styles.label}>{p.label}</Text>
                  <TextInput
                    style={styles.inputBox}
                    placeholder="••••••••"
                    placeholderTextColor="#556677"
                    secureTextEntry
                    onChangeText={handleChange(p.key)}
                    onBlur={handleBlur(p.key)}
                    value={(values as any)[p.key]}
                  />
                  {touched[p.key as keyof RegisterFormValues] &&
                    errors[p.key as keyof RegisterFormValues] && (
                      <Text style={styles.errorText}>
                        {errors[p.key as keyof RegisterFormValues]}
                      </Text>
                    )}
                </View>
              ))}

              <Text style={styles.label}>Select Ownership</Text>
              <View style={styles.roleRow}>
                {["Owner", "Manager", "Employee"].map((r) => (
                  <TouchableOpacity
                    key={r}
                    onPress={() => setRole(r)}
                    style={[styles.roleBtn, role === r && styles.activeBtn]}
                  >
                    <Text
                      style={[styles.roleText, role === r && styles.activeText]}
                    >
                      {r}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]}
                onPress={() => handleSubmit()}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#0B1C2B" />
                ) : (
                  <Text style={styles.submitText}>SUBMIT</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          )}
        </Formik>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#0B1C2B" },
  scrollContainer: {
    flexGrow: 1,
    padding: 25,
    backgroundColor: "#0B1C2B",
    paddingBottom: 50,
  },
  header: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 25,
  },
  group: { marginBottom: 18 },
  label: { color: "#FFFFFF", marginBottom: 8, fontSize: 14 },
  inputBox: {
    backgroundColor: "#162A3D",
    borderWidth: 1,
    borderColor: "#86D1D8",
    borderRadius: 10,
    color: "#FFF",
    padding: 15,
    justifyContent: "center",
  },
  errorText: { color: "#FF6B6B", fontSize: 12, marginTop: 5 },
  roleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  roleBtn: {
    borderWidth: 1,
    borderColor: "#86D1D8",
    padding: 12,
    borderRadius: 8,
    width: "31%",
    alignItems: "center",
  },
  activeBtn: { backgroundColor: "#86D1D8" },
  roleText: { color: "#86D1D8", textAlign: "center", fontWeight: "bold" },
  activeText: { color: "#0B1C2B" },
  submitBtn: {
    backgroundColor: "#86D1D8",
    padding: 18,
    borderRadius: 12,
    marginTop: 40,
    height: 60,
    justifyContent: "center",
  },
  submitText: {
    textAlign: "center",
    fontWeight: "bold",
    color: "#0B1C2B",
    fontSize: 16,
  },
});