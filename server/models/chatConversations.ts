import mongoose, { Schema, Types } from "mongoose";

export type ChatConversationStatus = "open" | "closed";

export interface ChatConversation {
	customerId: string;
	assignedAdminId?: string;
	status: ChatConversationStatus;
	lastMessage?: string;
	lastMessageAt?: Date;
	unreadForCustomer: number;
	unreadForAdmin: number;
}

const ChatConversationSchema = new Schema<ChatConversation>(
	{
		customerId: {
			type: String,
			required: true,
			index: true,
		},

		assignedAdminId: {
			type: String,
		},

		status: {
			type: String,
			enum: ["open", "closed"],
			default: "open",
		},

		lastMessage: {
			type: String,
			default: "",
		},

		lastMessageAt: {
			type: Date,
		},

		unreadForCustomer: {
			type: Number,
			default: 0,
		},

		unreadForAdmin: {
			type: Number,
			default: 0,
		},
	},
	{
		timestamps: true,
	},
);

ChatConversationSchema.index({
	customerId: 1,
	status: 1,
	updatedAt: -1,
});

const ChatConversation = mongoose.model<ChatConversation>(
	"ChatConversation",
	ChatConversationSchema,
);

export default ChatConversation;
