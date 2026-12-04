import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import ChatConversation from "../../models/chatConversations.js";

const getChatConversation = async (req: Request, res: Response) => {
	const { conversationId } = req.params;
	if (!conversationId) {
		return res.status(400).json({
			message: "Conversation ID is required",
		});
	}

	if (!isValidObjectId(conversationId)) {
		return res.status(400).json({
			message: "Invalid conversation ID",
		});
	}

	if (!req.user) {
		return res.status(401).json("Unauthorized");
	}
	try {
		const chatConversation = await ChatConversation.findById(conversationId);

		if (!chatConversation) {
			return res.status(404).json({
				message: "Conversation not found",
			});
		}

		// Get the authenticated user from your auth middleware
		const userId = req.user.clerkId;
		const userRole = req.user.role;

		const isAdmin = userRole === "admin";
		const isSender = String(chatConversation.customerId) === String(userId);

		// Allow only the conversation owner or an admin
		if (!isAdmin && !isSender) {
			return res.status(403).json({
				message: "You are not authorized to access this conversation",
			});
		}

		return res.status(200).json(chatConversation);
	} catch (error) {
		console.error("Could not load conversation:", error);

		// Leave responses like this for consistency with other error responses in the project
		return res.status(500).json("Could not load chat conversation");
	}
};

export default getChatConversation;
