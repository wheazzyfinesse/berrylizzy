import { getClerkInstance, useUser } from "@clerk/expo";
import { useEffect, useRef, useState } from "react";
import { Socket } from "socket.io-client";

import {
	FlatList,
	KeyboardAvoidingView,
	Platform,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import {
	ChatHisory,
	MessageAck,
	supportMode,
	UpdateMode,
} from "@/constants/types";
import {
	useGetChatConversationByIdQuery,
	useGetChatHistoryQuery,
} from "@/redux/features/apis/chatApi";
import Ionicons from "@react-native-vector-icons/ionicons";
import Toast from "react-native-toast-message";
import { useChatCache } from "@/redux/features/hooks/useChat";
import { SafeAreaView } from "react-native-safe-area-context";
import { createChatSocket } from "@/redux/features/apis/socketApi";
import Header from "./Header";
import Loading from "./Loading";
import ChatModeControls from "./ChatModeControls";
import Error from "./Error";
import { useChatTyping } from "@/redux/features/hooks/useChatTyping";

type ChatScreenProps = {
	conversationId: string;
};

const ChatScreen = ({ conversationId }: ChatScreenProps) => {
	const { user } = useUser();
	const { updateChatCache } = useChatCache(conversationId);
	const { data, isSuccess, isFetching, refetch } =
		useGetChatHistoryQuery(conversationId);

	const { data: chatConversation, isLoading: isChatConversationLoading } =
		useGetChatConversationByIdQuery(conversationId, {
			skip: !conversationId,
		});

	const socketRef = useRef<Socket | null>(null);
	const flatListRef = useRef<FlatList<ChatHisory>>(null);

	const [socket, setSocket] = useState<Socket | null>(null);
	const [messageText, setMessageText] = useState("");
	const [supportMode, setSupportMode] = useState<supportMode>();
	const [isSending, setIsSending] = useState(false);

	const isAdmin = user?.publicMetadata?.role === "admin";

	const { notifyTyping, stopTyping, typingLabel, isOtherTyping } =
		useChatTyping({
			socket,
			conversationId,
		});

	useEffect(() => {
		if (!data?.length) return;
		flatListRef.current?.scrollToEnd({
			animated: true,
		});
	}, [data]);

	useEffect(() => {
		if (!chatConversation) {
			return;
		}
		setSupportMode(chatConversation.supportMode);
	}, [chatConversation]);

	useEffect(() => {
		if (!socket) return;

		const handleUnreadUpdate = (data: {
			conversationId: string;
			unreadForCustomer: number;
			unreadForAdmin: number;
		}) => {
			if (data.conversationId !== conversationId) return;
		};

		socket.on("chat:unread:update", handleUnreadUpdate);

		return () => {
			socket.off("chat:unread:update", handleUnreadUpdate);
		};
	}, [socket, conversationId]);

	useEffect(() => {
		if (!isSuccess) return;
		let active = true;
		let newSocket: Socket | null = null;
		const connectChat = async () => {
			try {
				// Validation and authentication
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

				// Socket.IO connection to the backend
				newSocket = createChatSocket(token);
				socketRef.current = newSocket;
				setSocket(newSocket);
				// Using Socket Connection to the emit event
				newSocket.on("connect", () => {
					if (!active) return;
					// sending or emitting an event to the backend
					newSocket?.emit("chat:join", conversationId, (result: MessageAck) => {
						if (!active) return;
						if (!result.success) {
							console.error("Could not join conversation", result.message);
						}
						Toast.show({
							type: "success",
							text1: "Success",
							text2: result.message ?? "Welcome, you joined the chat!",
						});
					});
				});

				// Listen for the support mode update
				newSocket.on("chat:mode:update", (message: UpdateMode) => {
					if (!active) return;

					setSupportMode(message.supportMode);

					if (message.supportMode === "human") {
						Toast.show({
							type: "info",
							text1: "Support",
							text2: "You are now connected with a human agent.",
						});
					}
				});

				// Mark Messages as read when the user historys loads the chat screen
				newSocket.emit(
					"chat:read",
					conversationId,
					(result: { success: boolean; message?: string }) => {
						if (!result.success) {
							console.log("Could not mark chat as read:", result.message);
						}
					},
				);
				// Listening to/for an event from the backend
				newSocket.on("chat:message", (message: ChatHisory) => {
					if (!active) return;
					Toast.show({
						type: "info",
						text1: "Success",
						text2: "You have a new message",
					});
					updateChatCache(message);
				});

				// Disconnect socket when the component unmounts or when the conversationId changes
				newSocket.on("disconnect", () => {
					if (!active) return;
					socketRef.current = null;
				});

				// Connection error
				newSocket.on("connect_error", (error) => {
					console.error("socket connection error:", error.message);
				});

				// Connecting to socket
				newSocket.connect();
			} catch (error) {
				console.error("could not connect to chat", error);
			}
		};

		connectChat();

		return () => {
			active = false;
			newSocket?.off("chat:message");
			newSocket?.off("chat:mode:update");
			newSocket?.disconnect();
			socketRef.current = null;
		};
	}, [conversationId, isSuccess, updateChatCache]);

	// User send an events
	const sendChat = () => {
		const text = messageText.trim();
		const newSocket = socketRef.current;
		if (!newSocket || !newSocket?.connected) {
			console.error("Socket is not connected");
			return;
		}
		if (!text || isSending) return;
		setIsSending(true);
		stopTyping();

		// Emitting an Event to the backend
		newSocket.emit(
			"chat:send",
			{
				conversationId,
				text,
			},
			(result: MessageAck) => {
				setIsSending(false);

				if (!result.success || !result.data) {
					console.log("Message not sent:", result);
					return;
				}
				updateChatCache(result.data);
				setMessageText("");
			},
		);
	};

	if (!chatConversation || !user)
		return <Error title="Conversation not found" />;

	if (isChatConversationLoading) {
		return <Loading message="Loading chat conversation..." />;
	}

	return (
		<KeyboardAvoidingView
			className="flex-1 bg-white"
			behavior={Platform.OS === "ios" ? "padding" : undefined}
		>
			<SafeAreaView className="flex-1" edges={["top"]}>
				<Header
					showBack
					title={`Support from ${supportMode === "human" ? supportMode + " agent" : supportMode} `}
				/>
				{socket && (
					<ChatModeControls
						socket={socket}
						conversationId={conversationId}
						isAdmin={isAdmin}
						userId={user.id}
						initialSupportMode={chatConversation.supportMode}
						initialAssignedAdminId={chatConversation.assignedAdminId}
					/>
				)}
				<FlatList
					refreshing={isFetching}
					onRefresh={refetch}
					ref={flatListRef}
					inverted={false}
					data={data ?? []}
					keyExtractor={(item) => item._id}
					renderItem={({ item }) => {
						const isMine = item.senderId === user?.id;
						const ai = item.senderRole === "ai";

						return (
							<View
								className={`mb-2 max-w-[80%] rounded-xl p-3 ${
									isMine
										? "self-end bg-black"
										: ai
											? "self-start bg-blue-100"
											: "self-start bg-gray-100"
								}`}
							>
								<Text className={isMine ? "text-white" : "text-black"}>
									{item.text}
								</Text>
							</View>
						);
					}}
				/>
				{isOtherTyping && typingLabel && (
					<Text className="text-gray-500 text-xs px-4 py-2 italic">
						{typingLabel}
					</Text>
				)}
				{/* Input */}
				<View className="flex-row mb-5 items-center gap-2 border-t border-gray-200 p-3">
					<TextInput
						value={messageText}
						onChangeText={(text) => {
							setMessageText(text);
							notifyTyping();
						}}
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
