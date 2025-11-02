import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Link, Stack } from "expo-router";
import { useState } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text } from "react-native";

export default function RootLayout() {
	const [qc] = useState(() => new QueryClient());
	return (
		<QueryClientProvider client={qc}>
			<SafeAreaView style={{ flex: 1 }}>
				<Stack
					screenOptions={{
						headerTitle: "BilouBooks",
						headerRight: () => (
							<Link href="/book/new" asChild>
								<Pressable style={styles.addButton} accessibilityLabel="Ajouter un livre">
									<Text style={styles.plus}>+</Text>
								</Pressable>
							</Link>
						),
					}}
				/>
			</SafeAreaView>
		</QueryClientProvider>
	);
}

const styles = StyleSheet.create({
	addButton: {
		width: 40,
		height: 40,
		borderRadius: 20,
		backgroundColor: "red",
		alignItems: "center",
		justifyContent: "center",
		marginRight: 12,
	},
	plus: {
		color: "black",
		fontSize: 24,
		lineHeight: 40,
		fontWeight: "700",
	},
});