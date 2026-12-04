import { ID } from "./common";

export type SenderRole = "user" | "admin" | "ai";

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
	supportMode: supportMode;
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
export type UpdateMode = {
	success: boolean;
	supportMode: supportMode;
};

export type supportMode = "ai" | "human";
