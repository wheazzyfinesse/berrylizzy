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
import { ChatHisory, MessageAck } from "@/constants/types";
import { useGetChatHistoryQuery } from "@/redux/features/apis/chatApi";
import { createChatSocket } from "@/redux/lib/socket";
import Ionicons from "@react-native-vector-icons/ionicons";
import Toast from "react-native-toast-message";
import { useChatCache } from "@/redux/features/hooks/useChat";
import { SafeAreaView } from "react-native-safe-area-context";

type ChatScreenProps = {
	conversationId: string;
};

const ChatScreen = ({ conversationId }: ChatScreenProps) => {
	const { user } = useUser();
	const { data, isSuccess, isFetching, refetch } =
		useGetChatHistoryQuery(conversationId);
	const socketRef = useRef<Socket | null>(null);
	const flatListRef = useRef<FlatList<ChatHisory>>(null);
	const { updateChatCache } = useChatCache(conversationId);

	const [messageText, setMessageText] = useState("");
	const [isSending, setIsSending] = useState(false);
	useEffect(() => {
		if (!data?.length) return;

		flatListRef.current?.scrollToEnd({
			animated: true,
		});
	}, [data]);

	useEffect(() => {
		if (!isSuccess) return;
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
					// sending or emitting an event to the backend
					socket?.emit("chat:join", conversationId, (result: MessageAck) => {
						Toast.show({
							type: "success",
							text1: "Suceess",
							text2: result.message ?? "Welcome, you joined the chat!",
						});
						if (!active) return;

						if (!result.success) {
							console.error("Could not join conversation", result.message);
						}
					});
				});

				socket.on("disconnect", () => {
					if (!active) return;
					socketRef.current = null;
				});

				socket.on("connect_error", (error) => {
					console.error("socket connection error:", error.message);
				});

				// Listening to/for an event from the backend
				socket.on("chat:message", (message: ChatHisory) => {
					if (!active) return;
					Toast.show({
						type: "info",
						text1: "Suceess",
						text2: "You have a new message",
					});
					updateChatCache(message);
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
	}, [conversationId, isSuccess, updateChatCache]);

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
				// setHistory((previousMessages) => [...previousMessages, result.data!]);
				updateChatCache(result.data);

				setMessageText("");
			},
		);
	};

	return (
		<KeyboardAvoidingView
			className="flex-1 bg-white"
			behavior={Platform.OS === "ios" ? "padding" : undefined}
		>
			<SafeAreaView className="flex-1" edges={["bottom", "top"]}>
				<FlatList
					refreshing={isFetching}
					onRefresh={refetch}
					ref={flatListRef}
					inverted={false}
					data={data ?? []}
					keyExtractor={(item) => item._id}
					renderItem={({ item }) => {
						const isMine = item.senderId === user?.id;

						return (
							<View
								className={`mb-2 max-w-[80%] rounded-xl p-3 ${
									isMine ? "self-end bg-black" : "self-start bg-gray-100"
								}`}
							>
								<Text className={isMine ? "text-white" : "text-black"}>
									{item.text}
								</Text>
							</View>
						);
					}}
				/>
				{/* Input */}
				<View className="flex-row mb-5items-center gap-2 border-t border-gray-200 p-3">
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
							<Ionicons name="paper-plane" size={24} color="white" />
						</Text>
					</TouchableOpacity>
				</View>
			</SafeAreaView>
		</KeyboardAvoidingView>
	);
};

export default ChatScreen;
