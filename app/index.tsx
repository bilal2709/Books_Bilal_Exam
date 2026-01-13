import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
	FlatList,
	Image,
	Pressable,
	RefreshControl,
	StyleSheet,
	Text,
	TextInput,
	View
} from "react-native";
import BookCard from "../components/BookCard";
import { BooksApi } from "../service/api";

const styles = StyleSheet.create({
  toolbar: { padding: 10, gap: 8 },
  search: { backgroundColor: "#111", color: "#fff", padding: 8, borderRadius: 8 },
  filters: {
    marginTop: 8,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    flexWrap: "wrap",
  },
  filterBtn: { paddingHorizontal: 8, paddingVertical: 6, backgroundColor: "#111", borderRadius: 8 },
  filterActive: { backgroundColor: "#E50914" },
  filterText: { color: "#fff", fontSize: 13 },
  sortBtn: { paddingHorizontal: 8, paddingVertical: 6, backgroundColor: "#222", borderRadius: 8 },

  headerImage: {
    width: 160,
    height: 160,
    alignSelf: "center",
    marginTop: 16,
    marginBottom: 10,
  },
});

export default function Index() {
  const { data, isLoading, isRefetching, refetch, isError, error } = useQuery({
    queryKey: ["books"],
    queryFn: BooksApi.list,
  });

  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "read" | "unread" | "fav">("all");
  const [sortBy, setSortBy] = useState<"none" | "title" | "author" | "theme">("none");

  const filtered = useMemo(() => {
    const arr = (data ?? []).slice();
    const term = String(q ?? "").trim().toLowerCase();

    let out = arr.filter((b) => {
      if (term) {
        const hay = `${b.name} ${b.author}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      if (filter === "read" && !b.read) return false;
      if (filter === "unread" && b.read) return false;
      if (filter === "fav" && !b.favorite) return false;
      return true;
    });

    if (sortBy !== "none") {
      out.sort((a, b) => {
        const aKey = String(
          sortBy === "title" ? a.name : sortBy === "author" ? a.author : a.theme ?? ""
        ).toLowerCase();
        const bKey = String(
          sortBy === "title" ? b.name : sortBy === "author" ? b.author : b.theme ?? ""
        ).toLowerCase();
        return aKey.localeCompare(bKey);
      });
    }

    return out;
  }, [data, q, filter, sortBy]);

  const numColumns = 3;

  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <Image
        source={require("../assets/Books.jpeg")}
        style={styles.headerImage}
        resizeMode="contain"
      />

      <View style={{ flex: 1 }}>
        <View style={styles.toolbar}>
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Rechercher titre / auteur"
            placeholderTextColor="#666"
            style={styles.search}
          />

          <View style={styles.filters}>
            <Pressable
              onPress={() => setFilter("all")}
              style={[styles.filterBtn, filter === "all" && styles.filterActive]}
            >
              <Text style={styles.filterText}>Tous</Text>
            </Pressable>

            <Pressable
              onPress={() => setFilter("read")}
              style={[styles.filterBtn, filter === "read" && styles.filterActive]}
            >
              <Text style={styles.filterText}>Lu</Text>
            </Pressable>

            <Pressable
              onPress={() => setFilter("unread")}
              style={[styles.filterBtn, filter === "unread" && styles.filterActive]}
            >
              <Text style={styles.filterText}>Non lu</Text>
            </Pressable>

            <Pressable
              onPress={() => setFilter("fav")}
              style={[styles.filterBtn, filter === "fav" && styles.filterActive]}
            >
              <Text style={styles.filterText}>Favoris</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                setSortBy((s) =>
                  s === "title" ? "author" : s === "author" ? "theme" : s === "theme" ? "none" : "title"
                )
              }
              style={styles.sortBtn}
            >
              <Text style={styles.filterText}>Trier: {sortBy === "none" ? "—" : sortBy}</Text>
            </Pressable>
          </View>
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(b) => String(b.id)}
          numColumns={numColumns}
          columnWrapperStyle={{ gap: 10 }}
          contentContainerStyle={{ gap: 10, padding: 10 }}
          renderItem={({ item }) => (
            <View style={{ flex: 1 / numColumns }}>
              <BookCard book={item} />
            </View>
          )}
          refreshControl={
            <RefreshControl refreshing={isLoading || isRefetching} onRefresh={refetch} />
          }
        />
      </View>
    </View>
  );
}
