import { ChatMessage } from "@/constants/types";
import { FlatList, Text, View } from "react-native";

type Message = {
	_id: string;
	conversationId: string;
	senderId: string;
	content: string;
	createdAt: string;
};

type Props = {
	messages: ChatMessage[];
	currentUserId: string;
};

const RenderChats = ({ messages, currentUserId }: Props) => {
	return (
		<FlatList
			data={messages}
			keyExtractor={(item) => item._id}
			renderItem={({ item }) => {
				const isMine = item.senderId === currentUserId;

				return (
					<View
						className={`flex-row mb-3 ${
							isMine ? "justify-end" : "justify-start"
						}`}
					>
						<View
							className={`max-w-[80%] rounded-2xl px-4 py-3 ${
								isMine ? "bg-primary" : "bg-gray-100"
							}`}
						>
							<Text className={isMine ? "text-white" : "text-black"}>
								{item.content}
							</Text>
						</View>
					</View>
				);
			}}
			inverted={false}
		/>
	);
};

export default RenderChats;
