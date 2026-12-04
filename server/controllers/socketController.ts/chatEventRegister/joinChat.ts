import { Types } from "mongoose";
import type { Server, Socket } from "socket.io";
import ChatConversation from "../../../models/chatConversations.js";
import { getConversationRoom } from "../../../utils/others/utils.js";
import type { Ack } from "../registerChatHandlers.js";
import type { supportMode } from "../../../models/chatMessages.js";

export interface JoinChatData {
	supportMode: supportMode;
	assignedAdminId: string | null | undefined;
}
// socket.on to listen or receieve event
// Listen to/Receive event called chat:join from frontend
const joinChat = async (io: Server, socket: Socket) => {
	socket.on("chat:join", async (conversationId, ack?: Ack<JoinChatData>) => {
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
			// join room
			await socket.join(room);

			// 3. If this user is an admin, take over the conversation
			if (isAdmin && chatConversation.supportMode !== "human") {
				chatConversation.supportMode = "human";
				chatConversation.assignedAdminId = userId;
				await chatConversation.save();

				// Notify everyone in the room, including this admin
				io.to(room).emit("chat:mode:update", {
					success: true,
					supportMode: "human",
					assignedAdminId: userId,
				});
			}

			// 4. Acknowledge the sender or event emitter that they have joined the room
			await socket.join(room);

			ack?.({
				success: true,
				message: "You joined the room",
				data: {
					supportMode: chatConversation.supportMode,
					assignedAdminId: chatConversation.assignedAdminId,
				},
			});
		} catch (error) {
			console.error("chat:join error:", error);

			ack?.({
				success: false,
				message: "Could not join conversation",
			});
		}
	});
};

export default joinChat;
