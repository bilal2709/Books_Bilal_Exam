import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { View } from "react-native";
import BookForm from "../../components/BookForm";
import { BooksApi } from "../../service/api";

export default function NewBook() {
  const qc = useQueryClient();
  const router = useRouter();

  const create = useMutation({
    mutationFn: BooksApi.create,
    onSuccess: async (b) => {
      await qc.invalidateQueries({ queryKey: ["books"] });
      router.push({ pathname: "/book/[id]", params: { id: String(b.id) } });
    },
  });

  return (
    <View style={{ flex: 1 }}>
      <BookForm onSubmit={(values) => create.mutate(values)} />
    </View>
  );
}
