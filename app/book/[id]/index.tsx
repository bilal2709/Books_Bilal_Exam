import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { Alert, Button, Text, View } from "react-native";
import { BooksApi } from "../../../lib/api";

export default function BookDetails() {
const { id } = useLocalSearchParams<{ id: string }>();
const qc = useQueryClient();
const router = useRouter();
const { data } = useQuery({ queryKey: ["book", id], queryFn: () => BooksApi.get(id!), enabled: !!id });

const del = useMutation({
mutationFn: () => BooksApi.remove(id!),
onSuccess: async () => {
await qc.invalidateQueries({ queryKey: ["books"] });
router.replace("/");
},
});

if (!data) return null;

return (
<View style={{ padding: 16, gap: 8 }}>
<Text style={{ fontSize: 22, fontWeight: "700" }}>{data.name}</Text>
<Text>Auteur: {data.author}</Text>
{!!data.publisher && <Text>Éditeur: {data.publisher}</Text>}
{!!data.year && <Text>Année: {data.year}</Text>}
<Text>Statut: {data.read ? "Lu" : "Non lu"}</Text>

<Link href={{ pathname: "/book/[id]/edit", params: { id: String(data.id) } }} asChild>
<Button title="Modifier" />
</Link>

<Button
title="Supprimer"
color="#c00"
onPress={() =>
Alert.alert("Supprimer", "Confirmer la suppression ?", [
{ text: "Annuler", style: "cancel" },
{ text: "Supprimer", style: "destructive", onPress: () => del.mutate() },
])
}
/>
</View>
);
}