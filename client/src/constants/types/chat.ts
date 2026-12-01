import { ID } from "./common";

export type SenderRole = "user" | "admin";

export interface ChatConversationId {
	_id: ID;
}
export interface ChatHisory {
	_id: ID;
	conversationId: string;
	senderId: string;
	senderRole: SenderRole;
	text: string;
	readAt: String;
	createdAt: string;
	updatedAt: string;
}

export type ConversationStatus = "open" | "closed";

export interface ChatConversation {
	_id: string;
	customerId: string;
	assignedAdminId?: string;
	status: ConversationStatus;
	lastMessage?: string;
	lastMessageAt?: string;
	unreadForCustomer: number;
	unreadForAdmin: number;
	createdAt: string;
	updatedAt: string;
}

export type MessageAck = {
	success: boolean;
	message?: string;
	data?: ChatHisory;
};
