import ChatScreen from "@/components/ChatScreen";
import { useLocalSearchParams } from "expo-router";

const ChatConversation = () => {
	const { conversationId } = useLocalSearchParams<{
		conversationId: string;
	}>();
	console.log(conversationId);
	if (!conversationId) return null;

	return <ChatScreen conversationId={conversationId} />;
};

export default ChatConversation;
