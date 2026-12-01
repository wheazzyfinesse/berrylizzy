import type { Request, Response } from "express";
import ChatMessage from "../../models/chatMessages.js";
import { isValidId } from "../../utils/others/utils.js";
import ChatConversation from "../../models/chatConversations.js";

const getChatMessages = async (req: Request, res: Response) => {
	try {
		if (!req.user) {
			return res.status(403).json("Unauthorized");
		}

		const userId = req.user.clerkId;

		const { conversationId } = req.params;

		const chatConversation = await ChatConversation.findById(conversationId);

		if (!chatConversation) {
			return res.status(404).json("Conversation not found");
		}

		const isCustomer = chatConversation.customerId === userId;
		const isAdmin = req.user.role === "admin";

		if (!isCustomer && !isAdmin) {
			return res.status(403).json("Not authorized");
		}
		const validConversationId = isValidId(conversationId);
		// Add your customer/admin authorization check here.
		if (!validConversationId) {
			return res.status(500).json("Invalid conversation id");
		}
		const chatMessages = await ChatMessage.find({
			conversationId,
		}).sort({ createdAt: 1 });

		return res.status(200).json(chatMessages);
	} catch {
		return res.status(500).json("Could not load messages");
	}
};

export default getChatMessages;
