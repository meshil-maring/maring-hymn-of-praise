import { useCallback, useMemo, useState } from "react";
import { router } from "expo-router";
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useBookmarks } from "../../BookmarkContext";
import AppIcon from "../../AppIcon";
import {
  ALPHABETICAL_HYMNS,
  NUMERICAL_HYMNS,
  TABS,
  TOPICAL_HYMNS,
  type Hymn,
  type Tab,
} from "../../hymns";
const ROW_HEIGHT = 50;
const LIST_PADDING_TOP = 16;

export default function HomeScreen() {
  const [activeTab, setActiveTab] = useState<Tab>("Numerical");
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const { bookmarks, toggleBookmark } = useBookmarks();

  const hymns = useMemo(() => {
    const source =
      activeTab === "Topical Index"
        ? TOPICAL_HYMNS
        : activeTab === "Alphabetical"
          ? ALPHABETICAL_HYMNS
          : NUMERICAL_HYMNS;
    const query = searchText.trim().toUpperCase();

    return source.filter(
      (hymn) =>
        (!showBookmarks || bookmarks.has(hymn.id)) &&
        (!query || hymn.title.includes(query) || hymn.id.includes(query))
    );
  }, [activeTab, bookmarks, searchText, showBookmarks]);

  const renderHymn = useCallback(
    ({ item, index }: { item: Hymn; index: number }) => (
      <View
        style={[
          styles.hymnRow,
          index % 2 === 0 ? styles.rowShaded : styles.rowWhite,
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Hymn ${item.id}: ${item.title}`}
          onPress={() =>
            router.push({
              pathname: "/song/[id]",
              params: { id: item.id },
            })
          }
          style={styles.hymnInfo}
        >
          <View style={styles.numberBadge}>
            <Text style={styles.numberText}>{item.id}</Text>
          </View>
          <Text numberOfLines={1} style={styles.hymnTitle}>
            {item.title}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            bookmarks.has(item.id)
              ? `Remove ${item.title} from bookmarks`
              : `Add ${item.title} to bookmarks`
          }
          hitSlop={8}
          onPress={() => toggleBookmark(item.id)}
          style={styles.rowBookmark}
        >
          <AppIcon
            name="star"
            fill={bookmarks.has(item.id) ? COLORS.black : "none"}
            stroke={COLORS.black}
          />
        </Pressable>
      </View>
    ),
    [bookmarks, toggleBookmark]
  );

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open menu"
          hitSlop={8}
          onPress={() => setMenuOpen(true)}
          style={styles.headerIconButton}
        >
          <AppIcon name="menu" stroke={COLORS.black} />
        </Pressable>

        {searchOpen ? (
          <TextInput
            autoFocus
            accessibilityLabel="Search hymns"
            onChangeText={setSearchText}
            placeholder="Search hymns"
            placeholderTextColor="#777"
            returnKeyType="search"
            style={styles.searchInput}
            value={searchText}
          />
        ) : (
          <Text numberOfLines={1} style={styles.headerTitle}>
            DUNPUYA MATHANGNA LAA
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={searchOpen ? "Close search" : "Search hymns"}
          hitSlop={8}
          onPress={() => {
            setSearchOpen((open) => !open);
            setSearchText("");
          }}
          style={styles.headerIconButton}
        >
          {searchOpen ? (
            <Text style={styles.closeIcon}>×</Text>
          ) : (
            <AppIcon name="search" stroke={COLORS.black} />
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            showBookmarks ? "Show all hymns" : "Show bookmarked hymns"
          }
          hitSlop={8}
          onPress={() => setShowBookmarks((show) => !show)}
          style={styles.headerIconButton}
        >
          <AppIcon
            name="star"
            fill={COLORS.black}
            stroke={COLORS.black}
          />
        </Pressable>
      </View>

      <View style={styles.tabsBar}>
        <ScrollView
          contentContainerStyle={styles.tabsContent}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[styles.tab, active && styles.activeTab]}
              >
                <Text style={[styles.tabText, active && styles.activeTabText]}>
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.listCard}>
        <FlatList
          data={hymns}
          getItemLayout={(_, index) => ({
            length: ROW_HEIGHT,
            offset: LIST_PADDING_TOP + ROW_HEIGHT * index,
            index,
          })}
          initialNumToRender={12}
          keyExtractor={(item, index) => `${item.id}-${item.title}-${index}`}
          maxToRenderPerBatch={12}
          renderItem={renderHymn}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          updateCellsBatchingPeriod={16}
          windowSize={7}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No hymns found</Text>
          }
        />
      </View>

      <Modal
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
        transparent
        visible={menuOpen}
      >
        <View style={styles.menuModal}>
          <Pressable
            accessibilityLabel="Close menu"
            onPress={() => setMenuOpen(false)}
            style={styles.menuScrim}
          />
          <View style={styles.drawer}>
            <Text style={styles.drawerTitle}>DUNPUYA MATHANGNA LAA</Text>
            <Pressable
              onPress={() => {
                setShowBookmarks(false);
                setMenuOpen(false);
              }}
              style={styles.drawerItem}
            >
              <Text style={styles.drawerItemText}>All hymns</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setShowBookmarks(true);
                setMenuOpen(false);
              }}
              style={styles.drawerItem}
            >
              <Text style={styles.drawerItemText}>Bookmarks</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const COLORS = {
  header: "#f5f5f5",
  white: "#ffffff",
  row: "#f8f8f8",
  inactiveTab: "#e5e6e9",
  activeTab: "#1f1f1f",
  yellow: "#ffdb00",
  black: "#080808",
};
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.header,
  },
  header: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    backgroundColor: COLORS.header,
  },
  headerIconButton: {
    width: 40,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    color: COLORS.black,
    fontSize: 17,
    fontFamily: "Poppins_700Bold",
    textAlign: "center",
    letterSpacing: 0.1,
  },
  searchInput: {
    flex: 1,
    height: 42,
    paddingHorizontal: 8,
    color: COLORS.black,
    fontSize: 16,
    fontFamily: "Poppins_400Regular",
  },
  closeIcon: {
    color: COLORS.black,
    fontSize: 31,
    lineHeight: 34,
    fontFamily: "Poppins_400Regular",
  },
  tabsBar: {
    height: 66,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e4e4e4",
  },
  tabsContent: {
    alignItems: "center",
    paddingHorizontal: 8,
  },
  tab: {
    height: 40,
    paddingHorizontal: 16,
    marginRight: 8,
    borderRadius: 22,
    backgroundColor: COLORS.inactiveTab,
    alignItems: "center",
    justifyContent: "center",
  },
  activeTab: {
    backgroundColor: COLORS.activeTab,
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  tabText: {
    color: "#292a2c",
    fontSize: 15,
    fontFamily: "Poppins_400Regular",
  },
  activeTabText: {
    color: COLORS.white,
  },
  listCard: {
    flex: 1,
    marginTop: 8,
    overflow: "hidden",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: COLORS.white,
  },
  listContent: {
    paddingTop: LIST_PADDING_TOP,
    paddingBottom: 12,
  },
  hymnRow: {
    height: ROW_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 18,
  },
  rowShaded: {
    backgroundColor: COLORS.row,
  },
  rowWhite: {
    backgroundColor: COLORS.white,
  },
  hymnInfo: {
    flex: 1,
    height: "100%",
    flexDirection: "row",
    alignItems: "center",
  },
  numberBadge: {
    width: 44,
    height: 32,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.yellow,
  },
  numberText: {
    color: COLORS.black,
    fontSize: 16,
    fontFamily: "Poppins_400Regular",
  },
  hymnTitle: {
    flex: 1,
    marginLeft: 17,
    color: COLORS.black,
    fontSize: 14.5,
    fontFamily: "Poppins_400Regular",
  },
  rowBookmark: {
    width: 28,
    height: 40,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  emptyText: {
    padding: 24,
    color: "#666",
    fontSize: 15,
    fontFamily: "Poppins_400Regular",
    textAlign: "center",
  },
  menuModal: {
    flex: 1,
    flexDirection: "row",
  },
  menuScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.38)",
  },
  drawer: {
    width: 280,
    paddingTop: 56,
    paddingHorizontal: 20,
    backgroundColor: COLORS.white,
  },
  drawerTitle: {
    marginBottom: 28,
    color: COLORS.black,
    fontSize: 17,
    fontFamily: "Poppins_700Bold",
  },
  drawerItem: {
    paddingVertical: 16,
  },
  drawerItemText: {
    color: COLORS.black,
    fontSize: 16,
    fontFamily: "Poppins_400Regular",
  },
});
