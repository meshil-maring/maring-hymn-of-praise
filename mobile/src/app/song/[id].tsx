import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet, Text } from "react-native";
import { useBookmarks } from "../../../BookmarkContext";
import { NUMERICAL_HYMNS } from "../../../hymns";
import SongScreen from "../../../SongScreen";

export default function SongRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const hymn = NUMERICAL_HYMNS.find((item) => item.id === id);
  const { bookmarks, toggleBookmark } = useBookmarks();

  if (!hymn) {
    return (
      <SafeAreaView style={styles.notFound}>
        <Text style={styles.notFoundText}>Hymn not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SongScreen
      hymn={hymn}
      hymns={NUMERICAL_HYMNS}
      isBookmarked={bookmarks.has(hymn.id)}
      onBack={() => router.back()}
      onSelectHymn={(nextHymn) =>
        router.replace({
          pathname: "/song/[id]",
          params: { id: nextHymn.id },
        })
      }
      onToggleBookmark={() => toggleBookmark(hymn.id)}
    />
  );
}

const styles = StyleSheet.create({
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  notFoundText: {
    color: "#080808",
    fontFamily: "Poppins_400Regular",
    fontSize: 16,
  },
});
