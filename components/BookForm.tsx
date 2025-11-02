import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert, Image, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import type { Book, BookInput } from "../service/types";

const CLOUD_NAME = "TON_CLOUD_NAME";
const UPLOAD_PRESET = "TON_UPLOAD_PRESET";

async function uploadToCloudinary(uri: string): Promise<string> {
  // Basic validation of configuration
  if (!CLOUD_NAME || CLOUD_NAME.includes("TON_") || !UPLOAD_PRESET || UPLOAD_PRESET.includes("TON_")) {
    throw new Error(
      "Cloudinary non configuré. Mettez à jour CLOUD_NAME et UPLOAD_PRESET dans BookForm.tsx pour activer l'upload."
    );
  }

  // fetch local file and upload via XHR (keeps React Native compatibility)
  const res = await fetch(uri);
  const blob = await res.blob();

  const form = new FormData();
  form.append("file", blob as any);
  form.append("upload_preset", UPLOAD_PRESET);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`);

    xhr.onload = () => {
      try {
        if (xhr.status !== 200 && xhr.status !== 201) {
          return reject(new Error(`Upload failed: ${xhr.status} ${xhr.responseText}`));
        }
        const json = JSON.parse(xhr.responseText);
        resolve(json.secure_url);
      } catch (err) {
        reject(err);
      }
    };

    xhr.onerror = () => reject(new Error("Upload failed (network)"));
    xhr.send(form);
  });
}

export default function BookForm({
  initial,
  onSubmit,
}: {
  initial?: Partial<Book>;
  onSubmit: (v: BookInput) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [author, setAuthor] = useState(initial?.author ?? "");
  const [publisher, setPublisher] = useState(initial?.publisher ?? "");
  const [year, setYear] = useState(initial?.year ? String(initial?.year) : "");
  const [read, setRead] = useState(Boolean(initial?.read));

  const [favorite, setFavorite] = useState(Boolean(initial?.favorite));
  const [rating, setRating] = useState(initial?.rating ? String(initial?.rating) : "");
  const [theme, setTheme] = useState(initial?.theme ?? "");

  const [coverUrl, setCoverUrl] = useState<string>(initial?.cover ?? "");
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;

    const selectedUri = result.assets[0].uri;
    try {
      setUploading(true);
      const url = await uploadToCloudinary(selectedUri);
      setCoverUrl(url);
    } catch (e: any) {
      console.log("Upload error:", e?.message ?? e);
      if (String(e?.message ?? "").includes("Cloudinary non configuré")) {
        // If on web and expo-image-picker returned a blob: URL, convert to data URL
        if (Platform.OS === "web" && selectedUri.startsWith("blob:")) {
          try {
            const resp = await fetch(selectedUri);
            const blob = await resp.blob();
            const dataUrl = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });
            setCoverUrl(dataUrl);
          } catch (convErr) {
            console.log("Conversion blob->dataURL failed:", convErr);
            setCoverUrl(selectedUri);
          }
        } else {
          setCoverUrl(selectedUri);
        }
        Alert.alert(
          "Upload non configuré",
          "L'upload vers Cloudinary n'est pas configuré. La couverture utilise l'URI locale (visible seulement sur l'appareil). Pour héberger l'image, configurez CLOUD_NAME et UPLOAD_PRESET dans components/BookForm.tsx."
        );
      } else {
        Alert.alert("Échec de l'upload de l'image", String(e?.message ?? "Erreur inconnue"));
      }
    } finally {
      setUploading(false);
    }
  };

  const title = initial ? "Modifier le livre" : "Ajouter un livre";

  return (
    <ScrollView style={formStyles.scroll} contentContainerStyle={formStyles.container}>
      <Text style={formStyles.title}>{title}</Text>

      <View style={formStyles.row}>
        <Text style={formStyles.label}>Titre</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Titre"
          placeholderTextColor="#666"
          style={formStyles.input}
        />
      </View>

      <View style={formStyles.row}>
        <Text style={formStyles.label}>Auteur</Text>
        <TextInput value={author} onChangeText={setAuthor} placeholder="Auteur" placeholderTextColor="#666" style={formStyles.input} />
      </View>

      <View style={formStyles.row}>
        <Text style={formStyles.label}>Éditeur</Text>
        <TextInput value={publisher} onChangeText={setPublisher} placeholder="Éditeur" placeholderTextColor="#666" style={formStyles.input} />
      </View>

      <View style={formStyles.rowInline}>
        <View style={{ flex: 1 }}>
          <Text style={formStyles.label}>Année</Text>
          <TextInput value={year} onChangeText={setYear} placeholder="1965" keyboardType="numeric" placeholderTextColor="#666" style={formStyles.input} />
        </View>
        <View style={{ width: 12 }} />
        <View style={{ width: 120 }}>
          <Text style={formStyles.label}>Favori</Text>
          <View style={formStyles.switchWrap}>
            <Switch value={favorite} onValueChange={setFavorite} />
          </View>
        </View>
      </View>

      <View style={formStyles.row}>
        <Text style={formStyles.label}>Couverture (URL)</Text>
        <TextInput
          value={coverUrl}
          onChangeText={setCoverUrl}
          placeholder="https://.../cover.jpg"
          style={formStyles.input}
          autoCapitalize="none"
          placeholderTextColor="#666"
        />
        <Pressable style={formStyles.uploadButton} onPress={pickImage} accessibilityLabel="Choisir une image">
          <Text style={formStyles.uploadButtonText}>{uploading ? "Upload..." : "Choisir depuis la galerie"}</Text>
        </Pressable>
        {coverUrl ? <Image source={{ uri: coverUrl }} style={formStyles.preview} /> : null}
      </View>

      <View style={formStyles.rowInline}>
        <View style={{ flex: 1 }}>
          <Text style={formStyles.label}>Note (0-5)</Text>
          <TextInput value={rating} onChangeText={setRating} keyboardType="numeric" style={formStyles.input} placeholderTextColor="#666" />
        </View>
        <View style={{ width: 12 }} />
        <View style={{ flex: 1 }}>
          <Text style={formStyles.label}>Thème</Text>
          <TextInput value={theme} onChangeText={setTheme} style={formStyles.input} placeholderTextColor="#666" />
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [formStyles.cta, pressed ? { opacity: 0.8 } : undefined]}
        onPress={() =>
          onSubmit({
            name,
            author,
            publisher: publisher || undefined,
            year: year ? Number(year) : undefined,
            read,
            favorite,
            rating: rating ? Number(rating) : undefined,
            theme: theme || undefined,
            cover: coverUrl || undefined,
          })
        }
      >
        <Text style={formStyles.ctaText}>Enregistrer</Text>
      </Pressable>
    </ScrollView>
  );
}

const formStyles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: "#000",
  },
  container: {
    padding: 20,
    gap: 14,
    backgroundColor: "#000",
    flexGrow: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 6,
  },
  row: {
    gap: 8,
  },
  rowInline: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  label: {
    color: "#bbb",
    marginBottom: 6,
    fontSize: 13,
  },
  input: {
    backgroundColor: "#111",
    borderColor: "#222",
    borderWidth: 1,
    color: "#fff",
    padding: Platform.OS === "ios" ? 12 : 10,
    borderRadius: 8,
  },
  switchWrap: { alignItems: "flex-start", marginTop: 8 },
  uploadButton: { marginTop: 10, backgroundColor: "#E50914", padding: 10, borderRadius: 8, alignItems: "center" },
  uploadButtonText: { color: "#fff", fontWeight: "700" },
  preview: { width: "100%", height: 220, borderRadius: 12, marginTop: 10 },
  cta: { marginTop: 18, backgroundColor: "#E50914", paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  ctaText: { color: "#fff", fontWeight: "800", fontSize: 16 },
});
