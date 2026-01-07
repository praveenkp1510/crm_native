import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Alert,
  StatusBar,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import axios from "axios";
import { API_URL } from "../constants/Config"; // Centralized URL

export default function Dashboard() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Ensure we get the email from navigation params
  const email = params.email as string;

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (email) {
      fetchUserData();
    } else {
      setLoading(false);
      console.warn("Dashboard received no email. Params:", params);
    }
  }, [email]);

  const fetchUserData = async () => {
    try {
      setLoading(true);

      // Axios GET request using query parameters
      // This matches your backend: const { email } = req.query;
      const response = await axios.get(`${API_URL}/auth/profile`, {
        params: { email: email },
      });

      if (response.data.success) {
        setUser(response.data.data);
      }
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message || "Could not fetch profile";
      console.error("Dashboard Fetch Error:", errorMsg);

      Alert.alert("Profile Error", errorMsg, [
        { text: "Go Back", onPress: () => router.back() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#86D1D8" />
        <Text style={styles.loadingText}>Loading Profile...</Text>
      </View>
    );
  }

  // If no user is found after loading
  if (!user) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: "#FFF", marginBottom: 20 }}>
          User profile not found.
        </Text>
        <Text
          style={{ color: "#86D1D8", textDecorationLine: "underline" }}
          onPress={() => router.replace("/register")}
        >
          Return to Login
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Topbar */}
      <View style={styles.topbar}>
        <Text style={styles.topbarTitle}>CRM Dashboard</Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.userName}>
            {user?.firstName} {user?.lastName || ""}
          </Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsRow}>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Role</Text>
            <Text style={styles.cardValue}>{user?.role || "Member"}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Status</Text>
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
              <Text
                style={[styles.cardValue, { color: "#4CAF50", fontSize: 16 }]}
              >
                Active
              </Text>
            </View>
          </View>
        </View>

        {/* Placeholder for more dashboard features */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            You are logged in as an {user?.role}. Your dashboard data is synced
            with the primary CRM database.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B1C2B",
  },
  centered: {
    flex: 1,
    backgroundColor: "#0B1C2B",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#86D1D8",
    marginTop: 15,
    fontSize: 14,
    letterSpacing: 1,
  },
  topbar: {
    height: 70,
    backgroundColor: "#162A3D",
    justifyContent: "center",
    paddingHorizontal: 25,
    borderBottomWidth: 1,
    borderBottomColor: "#1E3A52",
  },
  topbarTitle: {
    color: "#86D1D8",
    fontSize: 20,
    fontWeight: "bold",
    // Removed large marginTop to keep it centered in the bar
  },
  content: {
    padding: 25,
  },
  welcomeSection: {
    marginBottom: 35,
  },
  welcomeText: {
    color: "#86D1D8",
    fontSize: 16,
    opacity: 0.8,
  },
  userName: {
    color: "#FFF",
    fontSize: 32,
    fontWeight: "bold",
    marginTop: 5,
  },
  userEmail: {
    color: "#556677",
    fontSize: 14,
    marginTop: 5,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  card: {
    backgroundColor: "#162A3D",
    width: "48%",
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#243B53",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  cardLabel: {
    color: "#86D1D8",
    fontSize: 12,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  cardValue: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#4CAF50",
    marginRight: 8,
  },
  infoBox: {
    marginTop: 30,
    backgroundColor: "rgba(134, 209, 216, 0.05)",
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#86D1D8",
  },
  infoText: {
    color: "#94A3B8",
    fontSize: 14,
    lineHeight: 20,
  },
});
