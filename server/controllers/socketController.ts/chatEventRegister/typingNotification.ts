import type { Socket } from "socket.io";
import { Types } from "mongoose";

import ChatConversation from "../../../models/chatConversations.js";
import { getConversationRoom } from "../../../utils/others/utils.js";

const typingNotification = (socket: Socket) => {
	const validateConversationAccess = async (conversationId: string) => {
		if (!Types.ObjectId.isValid(conversationId)) return false;

		const conversation = await ChatConversation.findById(conversationId);

		if (!conversation) return false;

		const userId = socket.data.userId;
		const role = socket.data.role;

		const isCustomer = role === "user" && conversation.customerId === userId;

		const isAdmin = role === "admin";

		return isCustomer || isAdmin;
	};

	socket.on("chat:typing", async (payload: { conversationId: string }) => {
		try {
			const { conversationId } = payload;

			if (!conversationId) return;

			const hasAccess = await validateConversationAccess(conversationId);

			if (!hasAccess) return;
			const room = getConversationRoom(conversationId);

			socket.to(room).emit("chat:typing", {
				conversationId,
				userId: socket.data.userId,
				senderRole: socket.data.role,
			});
		} catch (error) {
			console.error("Typing event error:", error);
		}
	});

	socket.on("chat:stop-typing", async (payload: { conversationId: string }) => {
		try {
			const { conversationId } = payload;

			if (!conversationId) return;

			const hasAccess = await validateConversationAccess(conversationId);

			if (!hasAccess) return;

			const room = getConversationRoom(conversationId);

			socket.to(room).emit("chat:stop-typing", {
				conversationId,
				userId: socket.data.userId,
			});
		} catch (error) {
			console.error("Stop typing event error:", error);
		}
	});
};

export default typingNotification;
