import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Formik, FormikHelpers } from "formik";
import * as Yup from "yup";
import axios from "axios"; // 1. Import Axios
import { API_URL } from "../constants/Config"; // 2. Import your Config

// Interface for Login
interface LoginValues {
  email: string;
  password: string;
}

const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
});
 console.log("API_URL:", API_URL);
export default function LoginScreen() {
  const router = useRouter();

  const handleLogin = async (
    values: LoginValues,
    { setSubmitting }: FormikHelpers<LoginValues>
  ) => {
    try {
      setSubmitting(true);

      // 3. Use Axios and the central API_URL
      // Note: Endpoint changed to `${API_URL}/auth/login` as per your config logic
      const response = await axios.post(`${API_URL}/auth/login`, values);
     

      if (response.data.success || response.status === 200) {
        // SUCCESS: Credentials valid, navigate to OTP
        router.push({
          pathname: "/otp",
          params: { email: values.email },
        });
      }
    } catch (e: any) {
      // 4. Axios error handling
      if (e.response) {
        const status = e.response.status;
        const message = e.response.data.message;

        if (status === 404) {
          Alert.alert(
            "Account Not Found",
            "This email is not registered. Please create an account."
          );
        } else if (status === 401) {
          Alert.alert(
            "Invalid Password",
            "The password you entered is incorrect."
          );
        } else {
          Alert.alert("Error", message || "Something went wrong.");
        }
      } else {
        // Network or Server is down
        Alert.alert(
          "Network Error",
          "Unable to connect to the server. Check your Wi-Fi and IP address."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.bg}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.headerSection}>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>
              Log in to manage your CRM dashboard
            </Text>
          </View>

          <Formik
            initialValues={{ email: "", password: "" }}
            validationSchema={LoginSchema}
            onSubmit={handleLogin}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              values,
              errors,
              touched,
              isSubmitting,
            }) => (
              <View style={{ width: "100%" }}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Email ID</Text>
                  <TextInput
                    style={[
                      styles.box,
                      touched.email && errors.email && styles.boxError,
                    ]}
                    placeholder="name@company.com"
                    placeholderTextColor="#556677"
                    onChangeText={handleChange("email")}
                    onBlur={handleBlur("email")}
                    value={values.email}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                  {touched.email && errors.email && (
                    <Text style={styles.errorText}>{errors.email}</Text>
                  )}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Password</Text>
                  <TextInput
                    style={[
                      styles.box,
                      touched.password && errors.password && styles.boxError,
                    ]}
                    placeholder="Enter your password"
                    placeholderTextColor="#556677"
                    secureTextEntry
                    onChangeText={handleChange("password")}
                    onBlur={handleBlur("password")}
                    value={values.password}
                  />
                  {touched.password && errors.password && (
                    <Text style={styles.errorText}>{errors.password}</Text>
                  )}
                </View>

                <TouchableOpacity
                  style={[styles.btn, isSubmitting && { opacity: 0.7 }]}
                  onPress={() => handleSubmit()}
                  disabled={isSubmitting}
                >
                  <Text style={styles.btnText}>
                    {isSubmitting ? "VERIFYING..." : "SEND OTP"}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => router.push("/register")}
                  style={styles.registerLink}
                >
                  <Text style={styles.foot}>
                    Don't have an account?{" "}
                    <Text style={styles.linkHighlight}>Register Now</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </Formik>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: "#0B1C2B" },
  container: {
    flexGrow: 1,
    paddingHorizontal: 30,
    paddingVertical: 60,
    justifyContent: "center",
  },
  headerSection: {
    marginBottom: 40,
  },
  title: {
    color: "#FFF",
    fontSize: 34,
    fontWeight: "bold",
    textAlign: "left",
  },
  subtitle: {
    color: "#86D1D8",
    fontSize: 16,
    marginTop: 5,
    textAlign: "left",
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    color: "#FFF",
    marginBottom: 8,
    fontSize: 14,
    fontWeight: "500",
  },
  box: {
    backgroundColor: "#162A3D",
    borderWidth: 1,
    borderColor: "#86D1D8",
    borderRadius: 12,
    color: "#FFF",
    padding: 16,
    fontSize: 16,
  },
  boxError: {
    borderColor: "#FF6B6B",
  },
  errorText: {
    color: "#FF6B6B",
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
  btn: {
    backgroundColor: "#86D1D8",
    padding: 20,
    borderRadius: 12,
    marginTop: 10,
    shadowColor: "#86D1D8",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  btnText: {
    color: "#0B1C2B",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
    letterSpacing: 1,
  },
  registerLink: {
    marginTop: 30,
  },
  foot: {
    color: "#FFF",
    textAlign: "center",
    fontSize: 14,
  },
  linkHighlight: {
    color: "#86D1D8",
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
});
