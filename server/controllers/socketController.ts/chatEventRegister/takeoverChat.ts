import type { Server, Socket } from "socket.io";
import { Types } from "mongoose";

import ChatConversation from "../../../models/chatConversations.js";
import { getConversationRoom } from "../../../utils/others/utils.js";
import type { Ack } from "../registerChatHandlers.js";

const takeoverChat = (io: Server, socket: Socket) => {
	socket.on("chat:takeover", async (conversationId: string, ack?: Ack) => {
		try {
			if (!Types.ObjectId.isValid(conversationId)) {
				ack?.({
					success: false,
					message: "Invalid conversation ID",
				});
				return;
			}

			const userId = socket.data.userId;

			if (socket.data.role !== "admin") {
				ack?.({
					success: false,
					message: "Only admins can take over chats",
				});
				return;
			}

			const conversation = await ChatConversation.findOneAndUpdate(
				{
					_id: conversationId,
					supportMode: "ai",
					assignedAdminId: null,
				},
				{
					$set: {
						supportMode: "human",
						assignedAdminId: userId,
					},
				},
				{
					new: true,
				},
			);

			if (!conversation) {
				const existing = await ChatConversation.findById(conversationId);

				if (!existing) {
					ack?.({
						success: false,
						message: "Conversation not found",
					});
					return;
				}

				if (
					existing.supportMode === "human" &&
					existing.assignedAdminId === userId
				) {
					ack?.({
						success: true,
						message: "You already have this conversation",
					});
					return;
				}

				ack?.({
					success: false,
					message: "This conversation is already assigned",
				});
				return;
			}

			const room = getConversationRoom(conversationId);

			io.to(room).emit("chat:mode:update", {
				conversationId,
				supportMode: "human",
				assignedAdminId: userId,
			});

			ack?.({
				success: true,
				message: "You have taken over this conversation",
			});
		} catch (error) {
			console.error("chat:takeover error:", error);

			ack?.({
				success: false,
				message: "Could not take over conversation",
			});
		}
	});
};

export default takeoverChat;
