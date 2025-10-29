import { Link } from "expo-router";
import { Pressable, Switch, Text, View } from "react-native";
import type { Book } from "../lib/types";

export default function BookItem({ book, onToggle }: { book: Book; onToggle?: (next: boolean) => void }) {
return (
<View style={{ padding: 12, borderBottomWidth: 1, borderColor: "#eee", gap: 6 }}>
<Link href={{ pathname: "/book/[id]", params: { id: String(book.id) } }} asChild>
<Pressable>
<Text style={{ fontSize: 16, fontWeight: "600" }}>{book.name}</Text>
<Text style={{ opacity: 0.7 }}>{book.author}</Text>
{!!book.publisher && <Text style={{ opacity: 0.7 }}>{book.publisher}</Text>}
{!!book.year && <Text style={{ opacity: 0.7 }}>Année: {book.year}</Text>}
</Pressable>
</Link>
<View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
<Text>{book.read ? "Lu" : "Non lu"}</Text>
<Switch value={book.read} onValueChange={onToggle} />
</View>
</View>
);
}