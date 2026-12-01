import type { Request, Response } from "express";
import ChatConversation from "../../models/chatConversations.js";

const getOrCreateChatConversation = async (req: Request, res: Response) => {
	try {
		if (!req.user) {
			return res.status(403).json("Unauthorized");
		}
		const customerId = req.user.clerkId;

		let chatConversation = await ChatConversation.findOne({
			customerId,
			status: "open",
		}).sort({ updatedAt: -1 });

		if (!chatConversation) {
			chatConversation = await ChatConversation.create({
				customerId,
				status: "open",
			});
		}

		return res.status(200).json(chatConversation);
	} catch {
		return res.status(500).json("Failed to get ChatConversation");
	}
};

export default getOrCreateChatConversation;
