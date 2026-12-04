import ChatScreen from "@/components/ChatScreen";
import { useUser } from "@clerk/expo";
import { useLocalSearchParams, useRouter } from "expo-router";

const ChatConversation = () => {
	const { user } = useUser();
	const router = useRouter();
	const { conversationId } = useLocalSearchParams<{
		conversationId: string;
	}>();
	if (!conversationId) return null;

	if (!user) {
		router.push("/sign-in");
	}
	return <ChatScreen conversationId={conversationId} />;
};

export default ChatConversation;
