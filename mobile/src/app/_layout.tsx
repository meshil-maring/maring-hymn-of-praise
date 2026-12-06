import { Poppins_400Regular } from "@expo-google-fonts/poppins/400Regular";
import { Poppins_600SemiBold } from "@expo-google-fonts/poppins/600SemiBold";
import { Poppins_700Bold } from "@expo-google-fonts/poppins/700Bold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BookmarkProvider } from "../../BookmarkContext";

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (fontError) {
    throw fontError;
  }
  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <BookmarkProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </BookmarkProvider>
    </SafeAreaProvider>
  );
}
