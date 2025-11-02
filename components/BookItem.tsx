import { Text, View } from "react-native";
import type { Book } from "../service/types";
export default function BookItem({ book }: { book: Book }) {
return (
<View style={{ padding: 12 }}>
<Text style={{ color: "#fff" }}>{book.name}</Text>
</View>
);
}