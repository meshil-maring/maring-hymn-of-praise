import { useEffect, useMemo, useState } from "react";
import {
  BackHandler,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppIcon from "./AppIcon";

type Hymn = {
  id: string;
  title: string;
};

type SongSection = {
  type: "verse" | "chorus";
  lines: string[];
};

type SongData = {
  id: number;
  title: string;
  key: string;
  sections: SongSection[];
};

const isSongSection = (value: unknown): value is SongSection => {
  if (!value || typeof value !== "object") return false;
  const section = value as Record<string, unknown>;

  return (
    (section.type === "verse" || section.type === "chorus") &&
    Array.isArray(section.lines) &&
    section.lines.every((line) => typeof line === "string")
  );
};

type SongScreenProps = {
  hymn: Hymn;
  hymns: Hymn[];
  isBookmarked: boolean;
  onBack: () => void;
  onSelectHymn: (hymn: Hymn) => void;
  onToggleBookmark: () => void;
};

type TuneResponse = {
  images: string[];
};

const API_BASE_URL = (
  process.env.EXPO_PUBLIC_SERVER_URL ??
  "https://maring-hymn-of-praise-server.onrender.com"
).replace(/\/+$/, "");

const WEB_BASE_URL = "https://maring-hymn-of-praise.vercel.app";

const isSongData = (value: unknown): value is SongData => {
  if (!value || typeof value !== "object") return false;
  const song = value as Record<string, unknown>;

  return (
    typeof song.id === "number" &&
    typeof song.title === "string" &&
    typeof song.key === "string" &&
    Array.isArray(song.sections) &&
    song.sections.every(isSongSection)
  );
};

const songCache = new Map<number, SongData>();
const songRequests = new Map<number, Promise<SongData>>();

const fetchSongData = (id: number): Promise<SongData> => {
  const cached = songCache.get(id);
  if (cached) return Promise.resolve(cached);

  const existingRequest = songRequests.get(id);
  if (existingRequest) return existingRequest;

  const request = fetch(`${API_BASE_URL}/song/${id}`).then(async (response) => {
    if (!response.ok) {
      throw new Error(`Unable to load this hymn (${response.status}).`);
    }

    const result: unknown = await response.json();
    if (!isSongData(result) || result.id !== id) {
      throw new Error("The hymn response has an invalid format.");
    }

    songCache.set(id, result);
    return result;
  });

  songRequests.set(id, request);
  void request.then(
    () => {
      if (songRequests.get(id) === request) songRequests.delete(id);
    },
    () => {
      if (songRequests.get(id) === request) songRequests.delete(id);
    }
  );
  return request;
};

export default function SongScreen({
  hymn,
  hymns,
  isBookmarked,
  onBack,
  onSelectHymn,
  onToggleBookmark,
}: SongScreenProps) {
  const [song, setSong] = useState<SongData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<"song" | "tune">("song");
  const [fontSize, setFontSize] = useState(17);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tuneImages, setTuneImages] = useState<string[]>([]);
  const [tuneLoading, setTuneLoading] = useState(false);
  const [tuneError, setTuneError] = useState<string | null>(null);
  const [tunePage, setTunePage] = useState(0);
  const [tuneRequest, setTuneRequest] = useState(0);
  const [songRequest, setSongRequest] = useState(0);
  const [loadErrorId, setLoadErrorId] = useState<number | null>(null);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onBack();
        return true;
      }
    );
    return () => subscription.remove();
  }, [onBack]);

  useEffect(() => {
    const songId = Number(hymn.id);
    let active = true;
    setLoadError(null);
    setLoadErrorId(null);

    const position = hymns.findIndex((item) => item.id === hymn.id);
    const neighbors = [
      position > 0 ? hymns[position - 1] : null,
      position >= 0 && position < hymns.length - 1
        ? hymns[position + 1]
        : null,
    ];

    for (const neighbor of neighbors) {
      if (!neighbor) continue;
      void fetchSongData(Number(neighbor.id)).catch((error: unknown) => {
        console.warn(`Unable to prefetch hymn ${neighbor.id}.`, error);
      });
    }

    void fetchSongData(songId).then(
      (result) => {
        if (!active) return;
        setSong(result);
      },
      (error: unknown) => {
        if (!active) return;
        setLoadError(
          error instanceof Error ? error.message : "Unable to load this hymn."
        );
        setLoadErrorId(songId);
      }
    );

    return () => {
      active = false;
    };
  }, [hymn.id, hymns, songRequest]);

  useEffect(() => {
    if (activeType !== "tune") return;
    const controller = new AbortController();

    const loadTuneImages = async () => {
      setTuneLoading(true);
      setTuneError(null);
      setTuneImages([]);
      setTunePage(0);
      try {
        const response = await fetch(
          `${API_BASE_URL}/song/${Number(hymn.id)}/tune`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error(`Unable to load tune images (${response.status}).`);
        }
        const result: unknown = await response.json();
        if (
          !result ||
          typeof result !== "object" ||
          !Array.isArray((result as TuneResponse).images) ||
          !(result as TuneResponse).images.every(
            (image) => typeof image === "string"
          )
        ) {
          throw new Error("The tune response has an invalid format.");
        }
        setTuneImages((result as TuneResponse).images);
      } catch (error) {
        if (!controller.signal.aborted) {
          setTuneError(
            error instanceof Error
              ? error.message
              : "Unable to load tune images."
          );
        }
      } finally {
        if (!controller.signal.aborted) setTuneLoading(false);
      }
    };

    void loadTuneImages();
    return () => controller.abort();
  }, [activeType, hymn.id, tuneRequest]);

  const currentSongId = Number(hymn.id);
  const currentSong =
    songCache.get(currentSongId) ??
    (song?.id === currentSongId ? song : null);
  const currentLoadError =
    loadErrorId === currentSongId ? loadError : null;
  const currentLoading = !currentSong && !currentLoadError;
  const hymnPosition = hymns.findIndex((item) => item.id === hymn.id);
  const previousHymn = hymnPosition > 0 ? hymns[hymnPosition - 1] : null;
  const nextHymn =
    hymnPosition >= 0 && hymnPosition < hymns.length - 1
      ? hymns[hymnPosition + 1]
      : null;
  const sections = useMemo(() => {
    let verseNumber = 0;
    return (currentSong?.sections ?? []).map((section) => ({
      ...section,
      verseNumber: section.type === "verse" ? ++verseNumber : null,
    }));
  }, [currentSong]);

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to hymn list"
          hitSlop={8}
          onPress={onBack}
          style={styles.headerButton}
        >
          <AppIcon name="back" fill={COLORS.black} />
        </Pressable>
        <Text numberOfLines={1} style={styles.headerTitle}>
          {Number(hymn.id)}. {currentSong?.title ?? hymn.title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hymn options"
          hitSlop={8}
          onPress={() => setMenuOpen(true)}
          style={styles.headerButton}
        >
          <AppIcon name="more" fill={COLORS.black} />
        </Pressable>
      </View>

      <View style={styles.typeSelector}>
        {(["song", "tune"] as const).map((type) => {
          const active = activeType === type;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              key={type}
              onPress={() => setActiveType(type)}
              style={[styles.typeButton, active && styles.activeTypeButton]}
            >
              <Text
                style={[styles.typeText, active && styles.activeTypeText]}
              >
                {type === "song" ? "Song" : "Tune"}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.content}>
        {activeType === "song" ? (
          <>
            {currentLoading ? (
              <Text style={styles.messageText}>Loading hymn...</Text>
            ) : currentLoadError ? (
              <View style={styles.messageBox}>
                <Text style={styles.messageText}>{currentLoadError}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setSongRequest((value) => value + 1)}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
              </View>
            ) : currentSong ? (
              <>
                <View style={styles.keyRow}>
                  <AppIcon name="play" fill={COLORS.black} size={18} />
                  <Text style={styles.keyText}>Key: {currentSong.key}</Text>
                </View>
                <ScrollView
                  contentContainerStyle={styles.lyricsContent}
                  showsVerticalScrollIndicator={false}
                  style={styles.lyricsScroll}
                >
                  {sections.map((section, index) =>
                    section.type === "verse" ? (
                      <View key={`${section.type}-${index}`} style={styles.verse}>
                        <Text style={[styles.verseNumber, { fontSize }]}>
                          {section.verseNumber}.
                        </Text>
                        <Text
                          style={[
                            styles.verseLines,
                            { fontSize, lineHeight: Math.round(fontSize * 1.65) },
                          ]}
                        >
                          {section.lines.join("\n")}
                        </Text>
                      </View>
                    ) : (
                      <Text
                        key={`${section.type}-${index}`}
                        style={[
                          styles.chorus,
                          { fontSize, lineHeight: Math.round(fontSize * 1.65) },
                        ]}
                      >
                        {section.lines.join("\n")}
                      </Text>
                    )
                  )}
                </ScrollView>
              </>
            ) : null}
          </>
        ) : tuneLoading ? (
          <Text style={styles.messageText}>Loading tune...</Text>
        ) : tuneError ? (
          <View style={styles.messageBox}>
            <Text style={styles.messageText}>{tuneError}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setTuneRequest((value) => value + 1)}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : tuneImages.length === 0 ? (
          <Text style={styles.messageText}>
            No tune image available for this song.
          </Text>
        ) : (
          <View style={styles.tuneViewer}>
            <Image
              resizeMode="contain"
              source={{ uri: tuneImages[tunePage] }}
              style={styles.tuneImage}
            />
            {tuneImages.length > 1 && (
              <View style={styles.tunePager}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Previous tune page"
                  disabled={tunePage === 0}
                  onPress={() => setTunePage((page) => page - 1)}
                  style={styles.tunePageButton}
                >
                  <Text style={styles.tunePageButtonText}>Prev</Text>
                </Pressable>
                <Text style={styles.tunePageText}>
                  {tunePage + 1} / {tuneImages.length}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Next tune page"
                  disabled={tunePage === tuneImages.length - 1}
                  onPress={() => setTunePage((page) => page + 1)}
                  style={styles.tunePageButton}
                >
                  <Text style={styles.tunePageButtonText}>Next</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
      </View>

      {activeType === "song" &&
        currentSong &&
        !currentLoading &&
        !currentLoadError && (
        <View style={styles.zoomControl}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Increase lyric size"
            disabled={fontSize >= 24}
            onPress={() => setFontSize((size) => Math.min(size + 1, 24))}
            style={styles.zoomButton}
          >
            <AppIcon name="plus" size={28} stroke={COLORS.black} />
          </Pressable>
          <View style={styles.zoomLabels}>
            <Text style={styles.zoomSideText}>
              {fontSize < 24 ? fontSize + 1 : ""}
            </Text>
            <Text style={styles.zoomCurrentText}>{fontSize}</Text>
            <Text style={styles.zoomSideText}>
              {fontSize > 8 ? fontSize - 1 : ""}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Decrease lyric size"
            disabled={fontSize <= 8}
            onPress={() => setFontSize((size) => Math.max(size - 1, 8))}
            style={styles.zoomButton}
          >
            <AppIcon name="minus" size={28} stroke={COLORS.black} />
          </Pressable>
        </View>
      )}

      <View style={styles.pageNavigation}>
        {previousHymn ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous hymn"
            onPress={() => onSelectHymn(previousHymn)}
            style={[styles.pageArrow, styles.previousArrow]}
          >
            <AppIcon name="left" stroke={COLORS.black} />
          </Pressable>
        ) : (
          <View style={styles.pageArrow} />
        )}
        <View style={styles.pageNumbers}>
          {previousHymn && (
            <Text style={styles.previousPage}>
              {Number(previousHymn.id)}
            </Text>
          )}
          <Text style={styles.currentPage}>{Number(hymn.id)}</Text>
          {nextHymn && (
            <Text style={styles.nextPage}>{Number(nextHymn.id)}</Text>
          )}
        </View>
        {nextHymn ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next hymn"
            onPress={() => onSelectHymn(nextHymn)}
            style={styles.nextArrow}
          >
            <AppIcon name="right" stroke={COLORS.black} />
          </Pressable>
        ) : (
          <View style={styles.pageArrow} />
        )}
      </View>

      <Modal
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
        transparent
        visible={menuOpen}
      >
        <View style={styles.menuModal}>
          <Pressable
            accessibilityLabel="Close hymn options"
            onPress={() => setMenuOpen(false)}
            style={styles.menuScrim}
          />
          <View style={styles.optionsMenu}>
            <Pressable
              onPress={() => {
                onToggleBookmark();
                setMenuOpen(false);
              }}
              style={styles.optionButton}
            >
              <Text style={styles.optionText}>
                {isBookmarked ? "Remove Bookmark" : "Add Bookmark"}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                void Linking.openURL(
                  `${WEB_BASE_URL}/song/edit/${Number(hymn.id)}`
                );
              }}
              style={styles.optionButton}
            >
              <Text style={styles.optionText}>Edit</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                void Share.share({
                  title: `${Number(hymn.id)}. ${hymn.title}`,
                  message: `${Number(hymn.id)}. ${hymn.title}`,
                  url: `${WEB_BASE_URL}/song/${Number(hymn.id)}`,
                });
              }}
              style={styles.optionButton}
            >
              <Text style={styles.optionText}>Share</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                void Linking.openURL(
                  `${WEB_BASE_URL}/contribute/submit?songId=${Number(hymn.id)}`
                );
              }}
              style={styles.optionButton}
            >
              <Text style={styles.optionText}>Report</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const COLORS = {
  black: "#080808",
  white: "#ffffff",
  muted: "#a9a9a9",
  yellow: "#ffd800",
  softGray: "#f5f5f5",
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    height: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    backgroundColor: "#fafafa",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#dedede",
    elevation: 2,
  },
  headerButton: {
    width: 36,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    marginHorizontal: 8,
    color: COLORS.black,
    fontFamily: "Poppins_700Bold",
    fontSize: 16,
    textAlign: "center",
  },
  typeSelector: {
    width: 184,
    height: 36,
    flexDirection: "row",
    alignSelf: "center",
    marginTop: 9,
    padding: 2,
    borderRadius: 10,
    backgroundColor: "#f1f1f1",
  },
  typeButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  activeTypeButton: {
    backgroundColor: "#1f1f1f",
  },
  typeText: {
    color: COLORS.black,
    fontFamily: "Poppins_400Regular",
    fontSize: 15,
  },
  activeTypeText: {
    color: COLORS.white,
  },
  content: {
    flex: 1,
  },
  keyRow: {
    height: 32,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    marginLeft: 28,
    gap: 8,
  },
  keyText: {
    color: COLORS.black,
    fontFamily: "Poppins_700Bold",
    fontSize: 16,
  },
  lyricsScroll: {
    flex: 1,
    marginTop: 24,
    marginLeft: 26,
    marginRight: 38,
  },
  lyricsContent: {
    paddingBottom: 24,
  },
  verse: {
    flexDirection: "row",
    marginBottom: 18,
  },
  verseNumber: {
    width: 22,
    color: COLORS.black,
    fontFamily: "Poppins_700Bold",
  },
  verseLines: {
    flex: 1,
    color: COLORS.black,
    fontFamily: "Poppins_400Regular",
  },
  chorus: {
    marginLeft: 35,
    marginBottom: 20,
    color: COLORS.black,
    fontFamily: "Poppins_700Bold",
  },
  messageBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  messageText: {
    marginHorizontal: 24,
    marginTop: 24,
    color: "#777",
    fontFamily: "Poppins_400Regular",
    fontSize: 15,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 12,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: COLORS.black,
  },
  retryText: {
    color: COLORS.white,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
  },
  zoomControl: {
    position: "absolute",
    top: "34%",
    right: 8,
    zIndex: 2,
    width: 44,
    paddingVertical: 6,
    alignItems: "center",
    borderRadius: 24,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  zoomButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: COLORS.white,
  },
  zoomLabels: {
    width: 36,
    height: 66,
    justifyContent: "center",
    alignItems: "center",
  },
  zoomSideText: {
    height: 22,
    color: COLORS.muted,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 22,
  },
  zoomCurrentText: {
    height: 22,
    color: COLORS.black,
    fontFamily: "Poppins_700Bold",
    fontSize: 14,
    lineHeight: 22,
  },
  pageNavigation: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 16,
    backgroundColor: COLORS.white,
  },
  pageArrow: {
    width: 42,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  previousArrow: {
    borderRadius: 22,
    backgroundColor: COLORS.yellow,
  },
  pageNumbers: {
    flexDirection: "row",
    alignItems: "center",
  },
  previousPage: {
    minWidth: 34,
    height: 34,
    borderTopLeftRadius: 9,
    borderBottomLeftRadius: 9,
    backgroundColor: COLORS.softGray,
    color: "#8eb7dc",
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    lineHeight: 34,
    textAlign: "center",
  },
  currentPage: {
    minWidth: 44,
    height: 44,
    overflow: "hidden",
    borderRadius: 10,
    backgroundColor: "#1f1f1f",
    color: COLORS.white,
    fontFamily: "Poppins_700Bold",
    fontSize: 18,
    lineHeight: 44,
    textAlign: "center",
  },
  nextPage: {
    minWidth: 34,
    height: 34,
    borderTopRightRadius: 9,
    borderBottomRightRadius: 9,
    backgroundColor: COLORS.softGray,
    color: "#8eb7dc",
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    lineHeight: 34,
    textAlign: "center",
  },
  nextArrow: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: COLORS.yellow,
  },
  tuneViewer: {
    flex: 1,
    alignItems: "center",
    padding: 16,
  },
  tuneImage: {
    flex: 1,
    width: "100%",
  },
  tunePager: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 8,
  },
  tunePageButton: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: COLORS.softGray,
  },
  tunePageButtonText: {
    color: COLORS.black,
    fontFamily: "Poppins_400Regular",
    fontSize: 14,
  },
  tunePageText: {
    color: "#777",
    fontFamily: "Poppins_400Regular",
    fontSize: 14,
  },
  menuModal: {
    flex: 1,
  },
  menuScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  optionsMenu: {
    position: "absolute",
    top: 54,
    right: 12,
    minWidth: 180,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#1f1f1f",
    elevation: 8,
  },
  optionButton: {
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  optionText: {
    color: COLORS.white,
    fontFamily: "Poppins_400Regular",
    fontSize: 14,
  },
});
