import Error from "@/components/Error";
import Loading from "@/components/Loading";
import { useGetChatConversationsQuery } from "@/redux/features/apis/chatApi";
import { useRouter } from "expo-router";
import { FlatList, Text, TouchableOpacity, View } from "react-native";

const AdminChatConversationsListPage = () => {
	const router = useRouter();

	const { data, isLoading, isFetching, error, refetch } =
		useGetChatConversationsQuery();

	if (isLoading) return <Loading />;
	if (error) return <Error />;

	return (
		<View>
			{/* Summary */}
			<View className="mx-5 mb-4 rounded-2xl bg-black p-5">
				<Text className="text-sm text-gray-300">Total messages</Text>

				<Text className="mt-1 text-3xl font-bold text-white">
					{data?.length}
				</Text>

				<Text className="mt-2 text-xs text-gray-400">
					{data?.reduce((sum, item) => {
						return sum + item.unreadForAdmin;
					}, 0)}
					new messages
				</Text>
			</View>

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
						<View className="flex-row items-center justify-between mb-1">
							<Text className="font-semibold flex-1" numberOfLines={1}>
								Customer: {item.customerId}
							</Text>

							{item.unreadForAdmin > 0 && (
								<View className="bg-red-500 rounded-full min-w-6 h-6 px-2 items-center justify-center ml-3">
									<Text className="text-white text-xs font-semibold">
										{item.unreadForAdmin}
									</Text>
								</View>
							)}
						</View>

						<Text className="text-gray-500" numberOfLines={1}>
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
		</View>
	);
};

export default AdminChatConversationsListPage;
