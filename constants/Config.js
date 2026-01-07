// constants/Config.js
import { Platform } from "react-native";

// Use your computer's IP address so your physical phone can connect
const DEV_IP = "10.85.149.86";

export const API_URL = `http://${DEV_IP}:5100/api`;

export const ENDPOINTS = {
  LOGIN: `${API_URL}/owner/login`,
  REGISTER: `${API_URL}/auth/register`,
  USERS: `${API_URL}/auth/users`,
};
