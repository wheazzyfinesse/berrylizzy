import type { Server, Socket } from "socket.io";
import { Types } from "mongoose";

import ChatConversation from "../../../models/chatConversations.js";
import { getConversationRoom } from "../../../utils/others/utils.js";

import type { Ack } from "../registerChatHandlers.js";

const releaseChat = (io: Server, socket: Socket) => {
	socket.on("chat:release", async (conversationId: string, ack?: Ack) => {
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
					message: "Only admins can release chats",
				});
				return;
			}

			const conversation = await ChatConversation.findOneAndUpdate(
				{
					_id: conversationId,
					supportMode: "human",
					assignedAdminId: userId,
				},
				{
					$set: {
						supportMode: "ai",
						assignedAdminId: null,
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

				if (existing.supportMode === "ai") {
					ack?.({
						success: true,
						message: "Conversation is already in AI mode",
					});
					return;
				}

				ack?.({
					success: false,
					message: "You are not assigned to this conversation",
				});
				return;
			}

			const room = getConversationRoom(conversationId);

			io.to(room).emit("chat:mode:update", {
				conversationId,
				supportMode: "ai",
				assignedAdminId: null,
			});

			ack?.({
				success: true,
				message: "Conversation released",
			});
		} catch (error) {
			console.error("chat:release error:", error);

			ack?.({
				success: false,
				message: "Could not release conversation",
			});
		}
	});
};

export default releaseChat;
