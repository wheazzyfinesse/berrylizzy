import type { Request, Response } from "express";
import ChatConversation from "../../models/chatConversations.js";

const getChatConversations = async (req: Request, res: Response) => {
	try {
		const chatConversations = await ChatConversation.find();
		if (!chatConversations) {
			return res.status(404).json("No Conversations found");
		}
		return res.status(200).json(chatConversations);
	} catch {
		return res.status(500).json("Could not load chat conversations");
	}
};

export default getChatConversations;
