import Error from "@/components/Error";
import Loading from "@/components/Loading";
import { useGetChatConversationsQuery } from "@/redux/features/apis/chatApi";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback } from "react";
import { FlatList, Text, TouchableOpacity } from "react-native";

const AdminChatConversationsListPage = () => {
	const router = useRouter();

	const { data, isLoading, isFetching, error, refetch } =
		useGetChatConversationsQuery();

	return (
		<FlatList
			data={data}
			refreshing={isFetching}
			onRefresh={() => {
				void refetch();
			}}
			keyExtractor={(item) => item._id}
			renderItem={({ item }) => (
				<TouchableOpacity
					onPress={() => router.push(`/chat/${item._id}`)}
					className="border-b border-gray-100 p-4"
				>
					<Text className="font-semibold">Customer: {item.customerId}</Text>

					<Text className="text-gray-500">
						{item.lastMessage || "No messages yet"}
					</Text>
				</TouchableOpacity>
			)}
			ListEmptyComponent={
				<Text className="text-center mt-10 text-secondary">
					No conversations found.
				</Text>
			}
		/>
	);
};

export default AdminChatConversationsListPage;
