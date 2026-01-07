import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import axios from "axios"; 
import { API_URL } from "../constants/Config"; 

export default function OTPScreen() {
  const { email } = useLocalSearchParams(); 
  const router = useRouter();

  // States
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(120); 
  const [canResend, setCanResend] = useState(false);

  // Refs for auto-focusing next/previous boxes
  const inputRefs = useRef<Array<TextInput | null>>([]);

  // Helper to mask email (e.g., tesXXXXX@gmail.com)
  const maskEmail = (mail: string | string[] | undefined) => {
    if (!mail || typeof mail !== "string") return "your email";
    const [name, domain] = mail.split("@");
    if (name.length <= 3) return `${name}XXXXX@${domain}`;
    return `${name.substring(0, 3)}XXXXX@${domain}`;
  };

  // Timer logic
  useEffect(() => {
    let interval: any; 
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Auto-focus next box
    if (text.length !== 0 && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    // Backspace to previous box
    if (e.nativeEvent.key === "Backspace" && otp[index] === "" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpCode = otp.join("");
    if (otpCode.length < 6) {
      Alert.alert("Invalid", "Please enter the full 6-digit code.");
      return;
    }

    setLoading(true);
    try {
      // API call using Axios and Config URL
      const response = await axios.post(`${API_URL}/auth/verify-otp`, { 
        email: email, 
        otp: otpCode 
      });

      if (response.data.success || response.status === 200) {
        Alert.alert("Success", "Identity Verified!");
        // Passing the email to the dashboard so fetchUserData() works there
        router.replace({ 
          pathname: "/dashboard", 
          params: { email: email } 
        });
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || "Invalid OTP or Server Error";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/auth/resend-otp`, { email });

      if (response.data.success || response.status === 200) {
        Alert.alert("Sent", "A fresh code has been sent to your email.");
        setTimer(120); 
        setCanResend(false);
        setOtp(["", "", "", "", "", ""]); 
        inputRefs.current[0]?.focus(); 
      }
    } catch (error) {
      Alert.alert("Error", "Failed to resend. Please try later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verification</Text>
      <Text style={styles.msg}>
        Enter the 6-digit code sent to{"\n"}
        <Text style={styles.emailText}>{maskEmail(email)}</Text>
      </Text>

      <View style={styles.otpRow}>
        {otp.map((digit, i) => (
          <TextInput
            key={i}
            ref={(el) => {
              inputRefs.current[i] = el;
            }}
            style={[styles.otpInput, digit !== "" && styles.activeInput]}
            keyboardType="number-pad"
            maxLength={1}
            value={digit}
            onChangeText={(v) => handleChange(v, i)}
            onKeyPress={(e) => handleKeyPress(e, i)}
            placeholder="-"
            placeholderTextColor="#556677"
          />
        ))}
      </View>

      <View style={{ marginBottom: 40 }}>
        {canResend ? (
          <TouchableOpacity onPress={handleResend}>
            <Text style={styles.resendText}>
              Didn't receive code? <Text style={styles.linkText}>Resend</Text>
            </Text>
          </TouchableOpacity>
        ) : (
          <Text style={[styles.resendText, { color: "#556677" }]}>
            Resend code in{" "}
            <Text style={{ color: "#86D1D8" }}>{formatTime(timer)}</Text>
          </Text>
        )}
      </View>

      <TouchableOpacity
        style={[styles.verifyBtn, loading && { opacity: 0.7 }]}
        onPress={handleVerify}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#0B1C2B" />
        ) : (
          <Text style={styles.btnText}>VERIFY & PROCEED</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B1C2B",
    padding: 30,
    justifyContent: "center",
  },
  title: {
    color: "#FFF",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  msg: {
    color: "#AAA",
    textAlign: "center",
    marginBottom: 40,
    fontSize: 16,
    lineHeight: 24,
  },
  emailText: { color: "#86D1D8", fontWeight: "bold" },
  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 40,
  },
  otpInput: {
    width: 45,
    height: 55,
    backgroundColor: "#162A3D",
    borderWidth: 1.5,
    borderColor: "#334455",
    borderRadius: 12,
    color: "#FFF",
    textAlign: "center",
    fontSize: 22,
    fontWeight: "bold",
  },
  activeInput: {
    borderColor: "#86D1D8",
    backgroundColor: "#1C354D",
    elevation: 5,
    shadowColor: "#86D1D8",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  resendText: { color: "#FFFFFF", textAlign: "center" },
  linkText: { color: "#86D1D8", fontWeight: "bold" },
  verifyBtn: {
    backgroundColor: "#86D1D8",
    padding: 20,
    borderRadius: 12,
    elevation: 8,
  },
  btnText: {
    textAlign: "center",
    fontWeight: "bold",
    color: "#0B1C2B",
    fontSize: 16,
    letterSpacing: 1.2,
  },
});