import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { View } from "react-native";
import BookForm from "../../../components/BookForm";
import { BooksApi } from "../../../service/api";
import type { BookInput } from "../../../service/types";

export default function EditBook() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const qc = useQueryClient();
  const router = useRouter();

  const { data } = useQuery({
    queryKey: ["book", id],
    queryFn: () => BooksApi.get(id!),
    enabled: !!id,
  });

  const update = useMutation({
    mutationFn: (v: BookInput) => BooksApi.update(id!, v),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["books"] });
      await qc.invalidateQueries({ queryKey: ["book", id] });
      router.replace({ pathname: "/book/[id]", params: { id: String(id) } });
    },
  });

  if (!data) return null;

  return (
    <View style={{ flex: 1 }}>
      <BookForm initial={data} onSubmit={(values) => update.mutate(values)} />
    </View>
  );
}
