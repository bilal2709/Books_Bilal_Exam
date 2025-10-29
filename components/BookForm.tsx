import { useState } from "react";
import { Button, ScrollView, Switch, Text, TextInput, View } from "react-native";
import type { Book, BookInput } from "../lib/types";

export default function BookForm({ initial, onSubmit }: { initial?: Partial<Book>; onSubmit: (v: BookInput) => void }) {
const [name, setName] = useState(initial?.name ?? "");
const [author, setAuthor] = useState(initial?.author ?? "");
const [publisher, setPublisher] = useState(initial?.publisher ?? "");
const [year, setYear] = useState(initial?.year ? String(initial?.year) : "");
const [read, setRead] = useState(Boolean(initial?.read));

const [favorite, setFavorite] = useState(Boolean(initial?.favorite));
const [rating, setRating] = useState(initial?.rating ? String(initial?.rating) : "");
const [theme, setTheme] = useState(initial?.theme ?? "");

return (
<ScrollView contentContainerStyle={{ gap: 10, padding: 12 }}>
<Text>Nom</Text>
<TextInput value={name} onChangeText={setName} placeholder="Titre" style={styles.input} />

<Text>Auteur</Text>
<TextInput value={author} onChangeText={setAuthor} placeholder="Auteur" style={styles.input} />

<Text>Éditeur</Text>
<TextInput value={publisher} onChangeText={setPublisher} placeholder="Éditeur" style={styles.input} />

<Text>Année</Text>
<TextInput value={year} onChangeText={setYear} placeholder="1965" keyboardType="numeric" style={styles.input} />

<View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
<Text>Lu</Text>
<Switch value={read} onValueChange={setRead} />
</View>

<Text>Favori</Text>
<Switch value={favorite} onValueChange={setFavorite} />

<Text>Note (0-5)</Text>
<TextInput value={rating} onChangeText={setRating} placeholder="5" keyboardType="numeric" style={styles.input} />

<Text>Thème</Text>
<TextInput value={theme} onChangeText={setTheme} placeholder="Science-Fiction" style={styles.input} />

<Button
title="Enregistrer"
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
})
}
/>
</ScrollView>
);
}

const styles = { input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 10 } };