/** H&H Patente brand colours (brand/README.md) and UI tokens. */
export const colors = {
  navy: "#0F2743",
  navyLight: "#1F4A7A",
  green: "#009246",
  red: "#CE2B37",
  background: "#F2F4F7",
  card: "#FFFFFF",
  cardMuted: "#F6F7F9",
  text: "#0F172A",
  textMuted: "#64748B",
  border: "#E2E8F0",
  success: "#15803D",
  successBg: "#DCFCE7",
  danger: "#B91C1C",
  dangerBg: "#FEE2E2",
  white: "#FFFFFF",
} as const;

export const radius = { card: 22, button: 16, chip: 999 } as const;

export const shadow = {
  shadowColor: "#0F2743",
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;
