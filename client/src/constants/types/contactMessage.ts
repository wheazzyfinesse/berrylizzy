import { ID } from "./common";

export type ContactMessageStatus = "new" | "in_progress" | "resolved";

export interface ContactMessageRequest {
	name: string;
	email: string;
	subject: string;
	message: string;
}
export interface ContactMessageResponse {
	_id: string;
	name: string;
	email: string;
	status: ContactMessageStatus;
	subject: string;
	message: string;
	createdAt: string;
}

export interface UpdateContactStatusRequest {
	id: ID;
	status: ContactMessageStatus;
}
