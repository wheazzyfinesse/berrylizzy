import {
	ActivityIndicator,
	Alert,
	FlatList,
	Pressable,
	Text,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
	useGetContactMessagesQuery,
	useUpdateContactMessageStatusMutation,
	useDeleteContactMessageMutation,
} from "@/redux/features/apis/contactMessageApi";
import {
	ContactMessageRequest,
	ContactMessageResponse,
	ContactMessageStatus,
} from "@/constants/types";
import Toast from "react-native-toast-message";
import Header from "@/components/Header";

const statusOptions: ContactMessageStatus[] = [
	"new",
	"in_progress",
	"resolved",
];

const statusLabels: Record<ContactMessageStatus, string> = {
	new: "New",
	in_progress: "In progress",
	resolved: "Resolved",
};

const statusStyles: Record<ContactMessageStatus, string> = {
	new: "bg-orange-100 text-orange-700",
	in_progress: "bg-blue-100 text-blue-700",
	resolved: "bg-green-100 text-green-700",
};

const AdminMessagesScreen = () => {
	const router = useRouter();

	const {
		data: messages = [],
		isLoading,
		isError,
		refetch,
		isFetching,
	} = useGetContactMessagesQuery();

	const [updateStatus, { isLoading: isUpdating }] =
		useUpdateContactMessageStatusMutation();

	const [deleteMessage, { isLoading: isDeleting }] =
		useDeleteContactMessageMutation();

	const handleStatusChange = async (
		id: string,
		status: ContactMessageStatus,
	) => {
		try {
			await updateStatus({ id, status }).unwrap();
			Toast.show({
				type: "success",
				text1: "success",
				text2: "Message Status Updated successfully",
			});
		} catch {
			Toast.show({
				type: "success",
				text1: "Failed to update",
				text2: "Could not update the message status.",
			});
		}
	};

	const handleDelete = (message: ContactMessageResponse) => {
		Alert.alert(
			"Delete message",
			`Delete the message from ${message.name}? This action cannot be undone.`,
			[
				{
					text: "Cancel",
					style: "cancel",
				},
				{
					text: "Delete",
					style: "destructive",
					onPress: async () => {
						try {
							await deleteMessage(message._id).unwrap();
							Toast.show({
								type: "success",
								text1: "success",
								text2: "Message Deleted successfully",
							});
						} catch {
							Toast.show({
								type: "success",
								text1: "Failed to delete",
								text2: "Could not delete the message.",
							});
						}
					},
				},
			],
		);
	};

	const renderMessage = ({ item }: { item: ContactMessageResponse }) => {
		return (
			<View className="mb-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
				{/* Message header */}
				<View className="mb-3 flex-row items-start justify-between">
					<View className="mr-3 flex-1">
						<Text className="text-base font-bold text-gray-900">
							{item.name}
						</Text>

						<Text className="mt-1 text-xs text-gray-500">{item.email}</Text>
					</View>

					<View
						className={`rounded-full px-3 py-1 ${statusStyles[item.status]}`}
					>
						<Text className="text-xs font-semibold">
							{statusLabels[item.status]}
						</Text>
					</View>
				</View>

				{/* Subject and message */}
				<Text className="mb-2 text-sm font-bold text-gray-800">
					{item.subject}
				</Text>

				<Text className="text-sm leading-5 text-gray-600">{item.message}</Text>

				<Text className="mt-3 text-xs text-gray-400">
					{new Date(item.createdAt).toLocaleDateString()}
				</Text>

				{/* Status controls */}
				<View className="mt-4 border-t border-gray-100 pt-3">
					<Text className="mb-2 text-xs font-semibold text-gray-500">
						CHANGE STATUS
					</Text>

					<View className="flex-row flex-wrap gap-2">
						{statusOptions.map((status) => {
							const isSelected = item.status === status;

							return (
								<Pressable
									key={status}
									disabled={isSelected || isUpdating}
									onPress={() => handleStatusChange(item._id, status)}
									className={`rounded-lg border px-3 py-2 ${
										isSelected
											? "border-black bg-black"
											: "border-gray-200 bg-white"
									}`}
								>
									<Text
										className={`text-xs font-semibold ${
											isSelected ? "text-white" : "text-gray-600"
										}`}
									>
										{statusLabels[status]}
									</Text>
								</Pressable>
							);
						})}
					</View>
				</View>

				{/* Delete button */}
				<Pressable
					disabled={isDeleting}
					onPress={() => handleDelete(item)}
					className="mt-4 self-start rounded-lg bg-red-50 px-4 py-2"
				>
					<Text className="text-xs font-semibold text-red-600">
						Delete message
					</Text>
				</Pressable>
			</View>
		);
	};

	return (
		<SafeAreaView className="flex-1 bg-gray-50">
			{/* Header */}
			<Header showBack title="Contact Message" />
			<Text className="mt-1 p-4 text-sm text-gray-500">Customer enquiries</Text>

			{/* Summary */}
			<View className="mx-5 mb-4 rounded-2xl bg-black p-5">
				<Text className="text-sm text-gray-300">Total messages</Text>

				<Text className="mt-1 text-3xl font-bold text-white">
					{messages.length}
				</Text>

				<Text className="mt-2 text-xs text-gray-400">
					{messages.filter((message) => message.status === "new").length} new
					messages
				</Text>
			</View>

			{/* Message list */}
			{isLoading ? (
				<View className="flex-1 items-center justify-center">
					<ActivityIndicator size="large" color="#111111" />
					<Text className="mt-3 text-sm text-gray-500">
						Loading messages...
					</Text>
				</View>
			) : isError ? (
				<View className="flex-1 items-center justify-center px-6">
					<Text className="text-base font-semibold text-gray-800">
						Could not load messages
					</Text>

					<Pressable
						onPress={() => refetch()}
						className="mt-4 rounded-xl bg-black px-5 py-3"
					>
						<Text className="font-semibold text-white">Try again</Text>
					</Pressable>
				</View>
			) : (
				<FlatList
					data={messages}
					keyExtractor={(item) => item._id}
					renderItem={renderMessage}
					contentContainerStyle={{
						paddingHorizontal: 20,
						paddingBottom: 30,
						flexGrow: 1,
					}}
					refreshing={isFetching}
					onRefresh={refetch}
					ListEmptyComponent={
						<View className="flex-1 items-center justify-center py-20">
							<Text className="text-base font-semibold text-gray-800">
								No messages yet
							</Text>

							<Text className="mt-2 text-sm text-gray-500">
								Customer enquiries will appear here.
							</Text>
						</View>
					}
				/>
			)}
		</SafeAreaView>
	);
};

export default AdminMessagesScreen;
