import mongoose, { Schema, Types } from "mongoose";

export type SenderRole = "user" | "admin";

export interface IChatMessage {
	_id: string;
	conversationId: Types.ObjectId;
	senderId: string;
	senderRole: SenderRole;
	text: string;
	readAt: Date;
	createdAt: Date;
	updatedAt: Date;
}

export type ChatMessageResponse = {
	_id: string;
	conversationId: string;
	senderId: string;
	senderRole: SenderRole;
	text: string;
	readAt?: string | null;
	createdAt: string;
	updatedAt: string;
};

const ChatMessageSchema = new Schema<IChatMessage>(
	{
		conversationId: {
			type: Schema.Types.ObjectId,
			ref: "Conversation",
			required: true,
			index: true,
		},

		senderId: {
			type: String,
			required: true,
		},

		senderRole: {
			type: String,
			enum: ["user", "admin"],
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
