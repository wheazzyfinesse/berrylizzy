import { ContactMessageResponse } from "@/constants/types";
import formatDate from "@/redux/lib/formatDate";
import { View, Text } from "react-native";

interface RecentMessageCardProps {
	message: ContactMessageResponse | undefined;
}

const RecentMessageCard = ({ message }: RecentMessageCardProps) => {
	if (!message) return <Text>No Messages to display</Text>;
	return (
		<View key={message._id} className="bg-white py-1 pb-4 mb-2 px-4 rounded-xl">
			<View className="flex-row items-center justify-between">
				<Text className="text-lg font-bold">{message.subject}</Text>
				<Text className="text-xs t">{formatDate(message.createdAt)}</Text>
			</View>
			<View className="flex-row items-center mb-2">
				<Text className="text-xs">Name:</Text>
				<Text className="text-xs"> {message.name}</Text>
			</View>
			<Text className="h-px bg-surface mb-4" />
			<Text>{message.message}</Text>
		</View>
	);
};

export default RecentMessageCard;
