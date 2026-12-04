import mongoose, { Schema, Types } from "mongoose";

export type SenderRole = "ai" | "user" | "admin";
export type supportMode = "ai" | "human";

export interface IChatMessage {
	_id: string;
	conversationId: Types.ObjectId;
	senderId: string;
	senderRole: SenderRole;
	text: string;
	readAt: Date;
	supportMode: supportMode;
	createdAt: Date;
	updatedAt: Date;
}

const ChatMessageSchema = new Schema<IChatMessage>(
	{
		conversationId: {
			type: Schema.Types.ObjectId,
			ref: "ChatConversation",
			required: true,
			index: true,
		},
		supportMode: {
			type: String,
			enum: ["ai", "human"],
			default: "ai",
		},

		senderId: {
			type: String,
			required: true,
		},

		senderRole: {
			type: String,
			enum: ["ai", "user", "admin"],
			required: true,
		},

		text: {
			type: String,
			required: true,
			trim: true,
			maxlength: 4000,
		},

		readAt: {
			type: Date,
		},
	},
	{
		timestamps: true,
	},
);

ChatMessageSchema.index({
	conversationId: 1,
	createdAt: 1,
});

const ChatMessage = mongoose.model<IChatMessage>(
	"ChatMessage",
	ChatMessageSchema,
);

export default ChatMessage;
