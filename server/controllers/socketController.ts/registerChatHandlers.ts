import { Server, Socket } from "socket.io";
import joinChat from "./chatEventRegister/joinChat.js";
import receiveChat from "./chatEventRegister/receiveChat.js";
import type { IChatMessage } from "../../models/chatMessages.js";
import releaseChat from "./chatEventRegister/releaseChat.js";
import takeoverChat from "./chatEventRegister/takeoverChat.js";
import readChat from "./chatEventRegister/readChat.js";
import typingNotification from "./chatEventRegister/typingNotification.js";

export type Ack<T = IChatMessage> = (result: {
	success: boolean;
	message?: string;
	data?: T;
}) => void;
export const registerChatHandlers = (io: Server, socket: Socket) => {
	joinChat(io, socket);
	receiveChat(io, socket);
	releaseChat(io, socket);
	takeoverChat(io, socket);
	readChat(io, socket);
	typingNotification(socket);
};
