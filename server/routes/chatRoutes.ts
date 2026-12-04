import express from "express";
import getOrCreateChatConversation from "../controllers/chatControllers/getOrCreateChatConversation.js";
import getChatConversations from "../controllers/chatControllers/getChatConversations.js";
import { authorize, protect } from "../middleware/auth.js";
import getChatHistory from "../controllers/chatControllers/getChatHistory.js";
import getChatConversation from "../controllers/chatControllers/getChanconversation.js";

const chatRouter = express.Router();

chatRouter.post("/conversation", protect, getOrCreateChatConversation);
chatRouter.get(
	"/conversations",
	protect,
	authorize("admin"),
	getChatConversations,
);
chatRouter.get("/conversations/:conversationId", protect, getChatConversation);

chatRouter.get(
	"/conversations/:conversationId/history",
	protect,
	getChatHistory,
);

export default chatRouter;
