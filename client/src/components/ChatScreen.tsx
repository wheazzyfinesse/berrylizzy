import { getClerkInstance, useAuth, useUser } from "@clerk/expo";
import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

import {
	ActivityIndicator,
	FlatList,
	KeyboardAvoidingView,
	Platform,
	Pressable,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { ChatMessage, MessageAck } from "@/constants/types";
import { useGetChatMessagesQuery } from "@/redux/features/apis/chatApi";
import { createChatSocket } from "@/redux/lib/socket";
import Toast from "react-native-toast-message";
import Ionicons from "@react-native-vector-icons/ionicons";
import { COLORS } from "@/constants";

type ChatScreenProps = {
	conversationId: string;
};

const ChatScreen = ({ conversationId }: ChatScreenProps) => {
	const { user } = useUser();
	const { data, error, isLoading, refetch } =
		useGetChatMessagesQuery(conversationId);

	const socketRef = useRef<Socket | null>(null);

	const [messages, setMessages] = useState<ChatMessage[]>([]);
	const [messageText, setMessageText] = useState("");
	const [isJoining, setIsJoining] = useState(false);
	const [isConnected, setIsConnected] = useState(false);
	const [isSending, setIsSending] = useState(false);

	useEffect(() => {
		let active = true;
		let socket: Socket | null = null;
		const connectChat = async () => {
			try {
				// const tokenId = getToken();
				const token = await getClerkInstance().session?.getToken();

				if (!active) {
					console.error("no active");
					return;
				}
				if (!token) {
					console.error("no token");
					return;
				}
				// Connect to Socket.IO
				socket = createChatSocket(token);
				socketRef.current = socket;

				// Using Socket Connection to the emit event
				socket.on("connect", () => {
					if (!active) return;

					setIsConnected(true);
					setIsJoining(true);

					// sending or emitting an event to the backend
					socket?.emit("chat:join", conversationId, (result: MessageAck) => {
						if (!active) return;
						setIsJoining(false);

						if (!result.success) {
							console.error("Could not join conversation", result.message);
						}
					});
				});

				socket.on("disconnect", () => {
					if (!active) return;
					setIsConnected(false);
					setIsJoining(false);
					socketRef.current = null;
				});

				socket.on("connect_error", (error) => {
					console.error("socket connection error:", error.message);
				});

				// Listening to/for an event from the backend
				socket.on("chat:message", (message: ChatMessage) => {
					if (!active) return;

					setMessages((previousMessages) => [...previousMessages, message]);
				});

				// Connecting to socket
				socket.connect();
			} catch (error) {
				console.error("could not connect to chat", error);
			}
		};

		connectChat();

		return () => {
			active = false;
			socket?.off("chat:message");
			socket?.disconnect();
			socketRef.current = null;
		};
	}, [conversationId, getClerkInstance]);

	const sendChat = () => {
		const text = messageText.trim();
		const socket = socketRef.current;
		if (!socket || !socket?.connected) {
			console.error("Socket is not connected");
			return;
		}
		if (!text || isSending) return;

		setIsSending(true);
		// Emitting an Event tot the backend
		socket.emit(
			"chat:send",
			{
				conversationId,
				text,
			},
			(result: MessageAck) => {
				setIsSending(false);

				if (!result.success || !result.data) {
					console.error("Message could not be sent:", result.message);
					return;
				}
				setMessages((previousMessages) => [...previousMessages, result.data!]);

				setMessageText("");
			},
		);
	};

	return (
		<KeyboardAvoidingView
			className="flex-1 bg-white"
			behavior={Platform.OS === "ios" ? "padding" : undefined}
		>
			<FlatList
				data={messages}
				keyExtractor={(item) => item._id}
				renderItem={({ item }) => {
					const isOwnMessage = item.senderId === user?.id;

					return (
						<View
							className={`mb-2 max-w-[80%] rounded-xl p-3 ${
								isOwnMessage ? "self-end bg-black" : "self-start bg-gray-100"
							}`}
						>
							<Text className={isOwnMessage ? "text-white" : "text-black"}>
								{item.text}
							</Text>
						</View>
					);
				}}
			/>
			{/* Input */}
			<View className="flex-row items-center gap-2 border-t border-gray-200 p-3">
				<TextInput
					value={messageText}
					onChangeText={setMessageText}
					placeholder="Type a message..."
					className="flex-1 rounded-full bg-gray-100 px-4 py-3"
					multiline
				/>

				<TouchableOpacity
					onPress={sendChat}
					disabled={!messageText.trim() || isSending}
					className="rounded-full bg-black p-2"
				>
					<Text className="text-white">
						{isSending ? (
							<ActivityIndicator />
						) : (
							<Ionicons name="paper-plane" size={24} color="white" />
						)}
					</Text>
				</TouchableOpacity>
			</View>
		</KeyboardAvoidingView>
	);
};

export default ChatScreen;
