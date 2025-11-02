import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ImageBackground, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { BooksApi } from "../service/api";
import type { Book } from "../service/types";

export default function BookCard({ book }: { book: Book }) {
  const cover = book.cover || undefined;
  const qc = useQueryClient();
  const toggleFav = useMutation({
    mutationFn: (next: boolean) => BooksApi.toggleFavorite(book.id, next),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["books"] });
      await qc.invalidateQueries({ queryKey: ["book", String(book.id)] });
    },
  });

  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push({ pathname: "/book/[id]", params: { id: String(book.id) } })}
    >
      <ImageBackground
        source={cover ? { uri: cover } : undefined}
        style={styles.bg}
        imageStyle={styles.bgImage}
      >
        <Pressable
          onPress={() => toggleFav.mutate(!book.favorite)}
          style={{ position: "absolute", right: 8, top: 8, zIndex: 20 }}
          accessibilityLabel={book.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <Text style={[styles.heart, book.favorite ? styles.heartActive : undefined]}>♥</Text>
        </Pressable>
        <LinearGradient colors={["transparent", "rgba(0,0,0,0.7)"]} style={styles.grad} />
        <View style={styles.meta}>
          <Text numberOfLines={2} style={styles.title}>{book.name}</Text>
          <Text numberOfLines={1} style={styles.author}>{book.author}</Text>
          <View style={styles.badges}>
            {book.read && <Text style={[styles.badge, styles.badgeSpacing]}>LU</Text>}
            {book.rating ? (
              <Text style={styles.badge}>
                {"★".repeat(Math.max(1, Math.min(5, book.rating)))}
              </Text>
            ) : null}
          </View>
        </View>
      </ImageBackground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    aspectRatio: 2 / 3,
    borderRadius: 12,
    overflow: "hidden" as const,
    backgroundColor: "#111",
  },
  bg: {
    flex: 1,
    backgroundColor: "#222",
  },
  bgImage: {
    borderRadius: 12,
  },
  grad: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    borderRadius: 12,
  },
  meta: {
    position: "absolute",
    left: 8,
    right: 8,
    bottom: 8,
  },
  title: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  author: {
    color: "#ddd",
    fontSize: 12,
    marginTop: 2,
  },
  badges: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  badge: {
    color: "#fff",
    backgroundColor: "#E50914",
    paddingHorizontal: 6,
    paddingVertical: Platform.OS === "ios" ? 3 : 2,
    borderRadius: 6,
    fontSize: 10,
  },
  badgeSpacing: {
    marginRight: 6,
  },
  heart: {
    fontSize: 18,
    color: "#fff",
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  heartActive: {
    color: "#E50914",
  },
});
