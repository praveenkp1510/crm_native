CRM-MOBILE (Native Expo App)

**Role:** On-the-go Access | **Tech:** React Native, Expo Router, Formik, Yup.

## 1. Prerequisites (The Zero-Knowledge Path)

* **Expo Go:** Download the app from the Play Store/App Store.
* **LAN Connectivity:** Your computer and your phone **MUST** be on the same Wi-Fi.

## 2. The "Bridge" Configuration (Critical Step)

A common mistake is using `localhost` in the mobile app. To fix this:

1. Open CMD on your computer, type `ipconfig`.
2. Find your **IPv4 Address** (e.g., `192.168.1.15`).
3. Open `src/constants/Config.js` and update:
```javascript
export const API_URL = "http://192.168.1.15:5100/api";

```

## 3. Installation & Execution

1. Run `npm install`.
2. Run `npx expo start`.
3. Scan the QR Code. If it fails, type `s` in the terminal to switch between LAN and Tunnel mode.

## 4. Detailed Component Logic

* **OTP Verification:** The `OTPScreen` uses `useRef` to manage six different `TextInput` components. The logic includes an `onKeyPress` listener that detects "Backspace" to move the cursor to the previous box—a high-end UX feature.
* **Form Validation:** Using **Yup**, the "Submit" button stays disabled or triggers error messages until the password meets the complexity requirements (1 Uppercase, 1 Special Char, etc.).

---

# 🛠 MASTER TROUBLESHOOTING & KT SUMMARY

### Why is the project not working? (The Checklist)

1. **Is the Database on?** Check pgAdmin.
2. **Is the Backend on?** Check if the terminal says "Server running".
3. **Is the IP Correct?** If you are at a cafe or office, your IP changes. You **must** update the `Config.js` in the mobile app every time you change Wi-Fi.
4. **Are Ports open?** Sometimes Windows Firewall blocks Port 5100. Disable it or add an exception.

### Final KT Tip for Developers:

* **Backend Changes:** If you add a new field to the registration (e.g., "Gender"), you must update 3 places: The **Sequelize Model** (Backend), the **Formik InitialValues** (Mobile), and the **Table Headers** (Web).

---
