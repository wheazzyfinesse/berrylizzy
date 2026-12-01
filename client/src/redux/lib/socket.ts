import { io, Socket } from "socket.io-client";
export const SOCKET_URL = "http://192.168.1.15:3000";

export const createChatSocket = (token: any): Socket => {
	return io(SOCKET_URL, {
		autoConnect: false,
		path: "/socket.io",
		auth: { token },
	});
};
