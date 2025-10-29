import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useState } from "react";
import { SafeAreaView } from "react-native";

export default function RootLayout() {
const [qc] = useState(() => new QueryClient());
return (
<QueryClientProvider client={qc}>
<SafeAreaView style={{ flex: 1 }}>
<Stack screenOptions={{ headerTitle: "Books" }} />
</SafeAreaView>
</QueryClientProvider>
);
}