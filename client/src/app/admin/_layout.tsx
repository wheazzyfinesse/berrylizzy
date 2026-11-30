import { Tabs, useRouter } from "expo-router";
import { useEffect } from "react";
import { TouchableOpacity, Text } from "react-native";
import { COLORS } from "@/constants";
import Ionicons from "@react-native-vector-icons/ionicons";
import Loading from "@/components/Loading";
import { useUser } from "@clerk/expo";

export default function AdminLayout() {
	const { user, isLoaded } = useUser();

	const router = useRouter();

	useEffect(() => {
		if (isLoaded && (!user || user.publicMetadata?.role !== "admin")) {
			router.replace("/(tabs)");
		}
	}, [isLoaded, user]);

	if (!isLoaded) {
		return <Loading />;
	}

	if (!user || user.publicMetadata?.role !== "admin") return null;

	return (
		<Tabs
			screenOptions={{
				headerStyle: {
					backgroundColor: "#fff",
				},
				headerTintColor: COLORS.primary,
				headerTitleStyle: {
					fontWeight: "bold",
				},
				headerShadowVisible: false,
				tabBarActiveTintColor: COLORS.primary,
				tabBarInactiveTintColor: "gray",
				headerRight: () => (
					<TouchableOpacity
						onPress={() => router.replace("/(tabs)")}
						className="mr-4 flex-row items-center"
					>
						<Ionicons name="log-out-outline" size={24} color={COLORS.primary} />
						<Text className="ml-1 text-primary font-medium">Exit</Text>
					</TouchableOpacity>
				),
			}}
		>
			<Tabs.Screen
				name="index"
				options={{
					title: "Dashboard",
					tabBarIcon: ({ color, size }) => (
						<Ionicons name="grid-outline" size={size} color={color} />
					),
				}}
			/>
			<Tabs.Screen
				name="products"
				options={{
					title: "Products",
					tabBarIcon: ({ color, size }) => (
						<Ionicons name="cube-outline" size={size} color={color} />
					),
				}}
			/>
			<Tabs.Screen
				name="orders"
				options={{
					title: "Orders",
					tabBarIcon: ({ color, size }) => (
						<Ionicons name="receipt-outline" size={size} color={color} />
					),
				}}
			/>
			{/* <Tabs.Screen
				name="messages"
				options={{
					title: "Messages",
					tabBarIcon: ({ color, size }) => (
						<Ionicons name="create-outline" size={size} color={color} />
					),
				}}
			/> */}
		</Tabs>
	);
}
