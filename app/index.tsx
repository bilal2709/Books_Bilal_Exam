import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "expo-router";
import { Button, FlatList, RefreshControl, Text, View } from "react-native";
import BookItem from "../components/BookItem";
import { BooksApi } from "../lib/api";

export default function Index() {
const qc = useQueryClient();
const { data, isLoading, isRefetching, refetch, isError, error } = useQuery({ queryKey: ["books"], queryFn: BooksApi.list });

console.log('Debug:', { isLoading, isError, error, dataLength: data?.length });

const toggle = useMutation({
mutationFn: ({ id, next }: { id: string | number; next: boolean }) => BooksApi.toggleRead(id, next),
onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
});

if (isError) {
return (
<View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 16, gap: 12 }}>
<Text>Erreur de chargement</Text>
<Text style={{ opacity: 0.7 }}>{String((error as Error)?.message ?? "")}</Text>
<Button title="Réessayer" onPress={() => refetch()} />
</View>
);
}

if (!isLoading && (data?.length ?? 0) === 0) {
return (
<View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 16 }}>
<Text>Aucun livre</Text>
<Link href="/book/new" asChild>
<Button title="Ajouter un livre" />
</Link>
</View>
);
}

return (
<View style={{ flex: 1 }}>
<FlatList
data={data ?? []}
keyExtractor={(b) => String(b.id)}
renderItem={({ item }) => (
<BookItem book={item} onToggle={(next) => toggle.mutate({ id: item.id, next })} />
)}
refreshControl={<RefreshControl refreshing={isLoading || isRefetching} onRefresh={refetch} />}
/>
<Link href="/book/new" asChild>
<Button title="Ajouter un livre" />
</Link>
</View>
);
}