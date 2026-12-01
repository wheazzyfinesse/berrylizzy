import express from "express";
import getOrCreateChatConversation from "../controllers/chatConversationController.ts/getOrCreateChatConversation.js";
import getChatConversations from "../controllers/chatConversationController.ts/getChatConversations.js";
import { authorize, protect } from "../middleware/auth.js";
import getChatMessages from "../controllers/chatConversationController.ts/getChatConversationMessages.js";

const chatRouter = express.Router();

chatRouter.post("/conversation", protect, getOrCreateChatConversation);
chatRouter.get(
	"/conversations",
	protect,
	authorize("admin"),
	getChatConversations,
);

chatRouter.get(
	"/conversations/:conversationId/messages",
	protect,
	getChatMessages,
);

export default chatRouter;
