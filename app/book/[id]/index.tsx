import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Button, Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { Book, Note } from "../../../service/api";
import { BooksApi } from "../../../service/api";

export default function BookDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();

  const bookId = String(id);

  const { data } = useQuery({
    queryKey: ["book", bookId],
    queryFn: () => BooksApi.get(bookId),
    enabled: !!bookId,
  });

  const { data: notes } = useQuery({
    queryKey: ["book", bookId, "notes"],
    queryFn: () => BooksApi.listNotes(bookId),
    enabled: !!bookId,
  });

  const [newNote, setNewNote] = useState("");

  const addNote = useMutation({
    mutationFn: (content: string) => BooksApi.createNote(bookId, content),
    onSuccess: () => {
      setNewNote("");
      qc.invalidateQueries({ queryKey: ["book", bookId, "notes"] });
    },
    onError: (err) => Alert.alert("Erreur", String((err as Error)?.message ?? "Impossible d'ajouter la note")),
  });

  const toggleFav = useMutation({
    mutationFn: (next: boolean) => BooksApi.toggleFavorite(bookId, next),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["book", bookId] });
      await qc.invalidateQueries({ queryKey: ["books"] });
    },
  });

  const del = useMutation({
    mutationFn: () => BooksApi.remove(bookId),

    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ["books"] });
      await qc.cancelQueries({ queryKey: ["book", bookId] });

      const previousList = qc.getQueryData<Book[]>(["books"]);

      if (previousList) {
        qc.setQueryData<Book[]>(
          ["books"],
          previousList.filter((b) => String(b.id) !== bookId)
        );
      }
      qc.setQueryData(["book", bookId], undefined);

      return { previousList };
    },

    onError: (err, _vars, ctx) => {
      if (ctx?.previousList) {
        qc.setQueryData(["books"], ctx.previousList);
      }
      Alert.alert("Erreur", String((err as Error)?.message ?? "Suppression impossible"));
    },

    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["books"] });
      router.replace("/");
    },
  });

  const confirmDelete = () => {
    if (Platform.OS === "web") {
      // @ts-ignore
      if (window.confirm("Confirmer la suppression ?")) {
        del.mutate();
      }
      return;
    }
    Alert.alert("Supprimer", "Confirmer la suppression ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => del.mutate() },
    ]);
  };

  if (!data) return null;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#000" }}
      contentContainerStyle={{ padding: 16, gap: 12 as any }}
    >
      {data.cover ? (
        <Image
          source={{ uri: data.cover as string }}
          style={{ width: "100%", height: 320, borderRadius: 16 }}
        />
      ) : null}

      <View style={styles.headerRow}>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700" }}>{data.name}</Text>
        <Pressable
          onPress={() => toggleFav.mutate(!data.favorite)}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          accessibilityLabel={data.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <Text style={[styles.heart, data.favorite ? styles.heartActive : undefined]}>♥</Text>
        </Pressable>
      </View>
      <Text style={{ color: "#ddd" }}>Auteur: {data.author}</Text>
      {!!data.publisher && <Text style={{ color: "#ddd" }}>Éditeur: {data.publisher}</Text>}
      {!!data.year && <Text style={{ color: "#ddd" }}>Année: {data.year}</Text>}
  <Text style={{ color: "#ddd" }}>Statut: {data.read ? "Lu" : "Non lu"}</Text>

      <Button
        title="Modifier"
        color={Platform.OS === "ios" ? undefined : "#E50914"}
        onPress={() => router.push({ pathname: "/book/[id]/edit", params: { id: bookId } })}
      />

      <Button
        title="Supprimer"
        color={Platform.OS === "ios" ? undefined : "#c00"}
        onPress={confirmDelete}
      />

      <View style={{ marginTop: 12 }}>
        <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700", marginBottom: 8 }}>Notes</Text>
        {!notes || notes.length === 0 ? (
          <Text style={{ color: "#888", marginBottom: 8 }}>Aucune note</Text>
        ) : (
          <View>
            {notes.map((item: Note) => (
              <View key={String(item.id)} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#222" }}>
                <Text style={{ color: "#ddd" }}>{item.content}</Text>
                <Text style={{ color: "#666", fontSize: 12 }}>{new Date(item.createdAt).toLocaleString()}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ marginTop: 8 }}>
          <TextInput
            value={newNote}
            onChangeText={setNewNote}
            placeholder="Ajouter une note..."
            placeholderTextColor="#666"
            style={styles.noteInput}
            multiline
          />
          <Button
            title={addNote.status === "pending" ? "Ajout..." : "Ajouter la note"}
            onPress={() => {
              if (!newNote.trim()) return Alert.alert("Erreur", "La note est vide");
              addNote.mutate(newNote.trim());
            }}
          />
        </View>
      </View>

  <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  heart: {
    fontSize: 22,
    color: "#666",
    marginLeft: 12,
  },
  heartActive: {
    color: "#E50914",
  },
  noteInput: {
    borderWidth: 1,
    borderColor: "#333",
    backgroundColor: "#0b0b0b",
    color: "#fff",
    padding: 8,
    borderRadius: 8,
    minHeight: 60,
    marginBottom: 8,
  },
});
