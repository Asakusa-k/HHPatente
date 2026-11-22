/** On a physical phone, set EXPO_PUBLIC_API_URL to the computer's LAN IP (or use adb reverse). */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";
