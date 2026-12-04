import type { Socket, Server } from "socket.io";
import { Types } from "mongoose";

import ChatConversation from "../../../models/chatConversations.js";
import ChatMessage from "../../../models/chatMessages.js";
import { getConversationRoom } from "../../../utils/others/utils.js";
import type { Ack } from "../registerChatHandlers.js";

const readChat = (io: Server, socket: Socket) => {
	socket.on("chat:read", async (conversationId: string, ack?: Ack) => {
		try {
			if (!Types.ObjectId.isValid(conversationId)) {
				ack?.({
					success: false,
					message: "Invalid conversation ID",
				});
				return;
			}

			const conversation = await ChatConversation.findById(conversationId);

			if (!conversation) {
				ack?.({
					success: false,
					message: "Conversation not found",
				});
				return;
			}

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

			// Determine which messages this participant can read
			const senderRoles = isCustomer
				? (["admin", "ai"] as const)
				: (["user"] as const);

			// Mark unread messages as read
			await ChatMessage.updateMany(
				{
					conversationId: conversation._id,
					senderRole: {
						$in: senderRoles,
					},
					readAt: null,
				},
				{
					$set: {
						readAt: new Date(),
					},
				},
			);

			// Reset unread counter for the reader
			const unreadField = isCustomer ? "unreadForCustomer" : "unreadForAdmin";

			const updatedConversation = await ChatConversation.findByIdAndUpdate(
				conversationId,
				{
					$set: {
						[unreadField]: 0,
					},
				},
				{
					new: true,
				},
			);

			const room = getConversationRoom(conversationId);

			io.to(room).emit("chat:unread:update", {
				conversationId,
				unreadForCustomer: updatedConversation?.unreadForCustomer ?? 0,
				unreadForAdmin: updatedConversation?.unreadForAdmin ?? 0,
			});

			ack?.({
				success: true,
				message: "Messages marked as read",
			});
		} catch (error) {
			console.error("chat:read error:", error);

			ack?.({
				success: false,
				message: "Could not mark messages as read",
			});
		}
	});
};

export default readChat;
