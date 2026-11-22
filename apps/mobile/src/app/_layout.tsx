import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router/stack";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { PrefsProvider, usePrefs } from "@/lib/prefs";
import { colors } from "@/lib/theme";

SplashScreen.preventAutoHideAsync();

function Navigator() {
  const { ready } = usePrefs();
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
    />
  );
}

export default function RootLayout() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 5 * 60_000, retry: 1 } } }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <PrefsProvider>
        <StatusBar style="light" />
        <Navigator />
      </PrefsProvider>
    </QueryClientProvider>
  );
}
