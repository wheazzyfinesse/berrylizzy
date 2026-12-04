import type { Socket, Server } from "socket.io";
import { getConversationRoom } from "../../../utils/others/utils.js";
import ChatMessage from "../../../models/chatMessages.js";
import ChatConversation from "../../../models/chatConversations.js";
import { Types } from "mongoose";
import type { Ack } from "../registerChatHandlers.js";
import { generateAIResponse } from "../../openaiController/generateAIResponse.js";

const receiveChat = (io: Server, socket: Socket) => {
	socket.on(
		"chat:send",
		async (
			payload: {
				conversationId: string;
				text: string;
			},
			ack?: Ack,
		) => {
			try {
				const { conversationId, text } = payload;

				// Validate conversation ID
				if (!Types.ObjectId.isValid(conversationId)) {
					ack?.({
						success: false,
						message: "Invalid conversation ID",
					});
					return;
				}

				// Validate message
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

				// Authorization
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

				// Save customer/admin message
				const newMessage = await ChatMessage.create({
					conversationId: conversation._id,
					senderId: userId,
					senderRole: role,
					text: trimmedText,
				});

				// Update conversation
				conversation.lastMessage = trimmedText;
				conversation.lastMessageAt = new Date();
				await conversation.save();

				// Increment unread count
				const unreadField =
					role === "user" ? "unreadForAdmin" : "unreadForCustomer";

				const updatedConversation = await ChatConversation.findByIdAndUpdate(
					conversationId,
					{
						$inc: {
							[unreadField]: 1,
						},
					},
					{ new: true },
				);

				const room = getConversationRoom(conversationId);

				// Emit original message
				socket.to(room).emit("chat:message", newMessage);
				// Acknowledge sender
				ack?.({
					success: true,
					data: newMessage,
				});
				// Generate AI response
				// Generate AI response only for customer messages
				let aiMessage = null;

				if (role === "user" && updatedConversation?.supportMode == "ai") {
					const chatHistory = await ChatMessage.find({
						conversationId: conversation._id,
					})
						.sort({ createdAt: 1 })
						.limit(30)
						.lean();

					const messages = chatHistory.map((message) => ({
						senderRole: message.senderRole as "user" | "admin" | "ai",
						text: message.text,
					}));

					const response = await generateAIResponse({ messages });

					if (response) {
						aiMessage = await ChatMessage.create({
							conversationId: conversation._id,
							senderId: "ai",
							senderRole: "ai",
							text: response,
						});

						conversation.lastMessage = response;
						conversation.lastMessageAt = new Date();

						await conversation.save();

						io.to(room).emit("chat:message", aiMessage);
					}
				}

				// Notify unread counts
				io.to(room).emit("chat:unread:update", {
					conversationId,
					unreadForCustomer: updatedConversation?.unreadForCustomer ?? 0,
					unreadForAdmin: updatedConversation?.unreadForAdmin ?? 0,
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

export default receiveChat;
