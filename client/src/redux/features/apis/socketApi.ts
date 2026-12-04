import { io, Socket } from "socket.io-client";
const SOCKET_API_URL = "http://192.168.1.12:3000";
export const createChatSocket = (token: any): Socket => {
	return io(SOCKET_API_URL, {
		autoConnect: false,
		path: "/socket.io",
		auth: { token },
	});
};
