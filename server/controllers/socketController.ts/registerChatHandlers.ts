import { Server, Socket } from "socket.io";
import { Types } from "mongoose";
import ChatConversation from "../../models/chatConversations.js";
import ChatMessage, {
	type IChatMessage,
	type ChatMessageResponse,
} from "../../models/chatMessages.js";
import { getConversationRoom } from "../../utils/others/utils.js";

type JoinAck = (result: { success: boolean; message?: string }) => void;
type SendMessageAck = (result: {
	success: boolean;
	message?: string;
	data?: IChatMessage;
}) => void;
export const registerChatHandlers = (io: Server, socket: Socket) => {
	// Listen to/Receive event called chat:join from frontend
	socket.on("chat:join", async (conversationId: string, ack?: JoinAck) => {
		try {
			if (!Types.ObjectId.isValid(conversationId)) {
				ack?.({
					success: false,
					message: "Invalid conversation ID",
				});
				return;
			}

			const chatConversation = await ChatConversation.findById(conversationId);

			if (!chatConversation) {
				ack?.({
					success: false,
					message: "Conversation not found",
				});
				return;
			}

			const userId = socket.data.userId;
			const role = socket.data.role;

			const isCustomer = chatConversation.customerId === userId;

			const isAdmin = role === "admin";

			if (!isCustomer && !isAdmin) {
				ack?.({
					success: false,
					message: "Not authorized",
				});
				return;
			}

			// Creating the chat room for participants to join
			// This rooms must match the room other participants receive messages from during broadcast
			const room = getConversationRoom(conversationId);

			await socket.join(room);

			ack?.({
				success: true,
				message: "You joined the room",
			});
		} catch (error) {
			console.error("chat:join error:", error);

			ack?.({
				success: false,
				message: "Could not join conversation",
			});
		}
	});

	// Listen to/Receive event called chat:send from frontend
	socket.on(
		"chat:send",
		async (
			payload: {
				conversationId: string;
				text: string;
			},
			ack?: SendMessageAck,
		) => {
			try {
				// Extract payload
				const { conversationId, text } = payload;

				// Validate conversation ID
				if (!Types.ObjectId.isValid(conversationId)) {
					ack?.({
						success: false,
						message: "Invalid conversation ID",
					});
					return;
				}

				// Validate message text
				const trimmedText = text?.trim();

				if (!trimmedText) {
					ack?.({
						success: false,
						message: "Message cannot be empty",
					});
					return;
				}

				if (trimmedText.length > 5000) {
					ack?.({
						success: false,
						message: "Message is too long",
					});
					return;
				}

				// Find conversation
				const conversation = await ChatConversation.findById(conversationId);
				if (!conversation) {
					ack?.({
						success: false,
						message: "Conversation not found",
					});
					return;
				}

				// Verify authorization
				const userId = socket.data.userId;
				const role = socket.data.role;

				const isCustomer = conversation.customerId === userId;

				const isAdmin = role === "admin";

				if (!isCustomer && !isAdmin) {
					ack?.({
						success: false,
						message: "Not authorized",
					});
					return;
				}

				// Save message
				const newMessage = await ChatMessage.create({
					conversationId: conversation._id,
					senderId: userId,
					senderRole: role,
					text: trimmedText,
				});

				// Update conversation's latest message
				conversation.lastMessage = trimmedText;
				conversation.lastMessageAt = new Date();

				await conversation.save();
				// This room must be the same with the one participants joined
				const room = getConversationRoom(conversationId);

				// Send or emit event to the other participants in the room
				// While we also wait for acknowledgement of our event and keep listening to the room
				socket.to(room).emit("chat:message", newMessage);

				// Send data to the frontend event emitter  after receieveing their event
				// Acknowledge the sender with the saved message
				ack?.({
					success: true,
					data: newMessage,
				});
			} catch (error) {
				console.error("chat:send error:", error);

				ack?.({
					success: false,
					message: "Could not send message",
				});
			}
		},
	);
};
