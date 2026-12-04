import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";

type SenderRole = "user" | "admin";

interface ChatTypingPayload {
	conversationId: string;
	userId: string;
	senderRole?: SenderRole;
}

interface UseChatTypingProps {
	socket: Socket | null;
	conversationId: string;
}

export const useChatTyping = ({
	socket,
	conversationId,
}: UseChatTypingProps) => {
	const [typingRole, setTypingRole] = useState<SenderRole | null>(null);

	const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

	const isTyping = useRef(false);

	const stopTyping = useCallback(() => {
		if (typingTimeout.current) {
			clearTimeout(typingTimeout.current);
			typingTimeout.current = null;
		}

		if (isTyping.current && socket?.connected) {
			socket.emit("chat:stop-typing", { conversationId });
		}

		isTyping.current = false;
	}, [socket, conversationId]);

	const notifyTyping = useCallback(() => {
		if (!socket?.connected || !conversationId) return;

		if (!isTyping.current) {
			socket.emit("chat:typing", { conversationId });
			isTyping.current = true;
		}

		if (typingTimeout.current) {
			clearTimeout(typingTimeout.current);
		}

		typingTimeout.current = setTimeout(() => {
			stopTyping();
		}, 1200);
	}, [socket, conversationId, stopTyping]);

	useEffect(() => {
		if (!socket) return;

		const handleTyping = (payload: ChatTypingPayload) => {
			if (payload.conversationId !== conversationId) return;

			setTypingRole(payload.senderRole ?? null);
		};

		const handleStopTyping = (payload: ChatTypingPayload) => {
			if (payload.conversationId !== conversationId) return;

			setTypingRole(null);
		};

		socket.on("chat:typing", handleTyping);
		socket.on("chat:stop-typing", handleStopTyping);

		return () => {
			socket.off("chat:typing", handleTyping);
			socket.off("chat:stop-typing", handleStopTyping);

			if (typingTimeout.current) {
				clearTimeout(typingTimeout.current);
				typingTimeout.current = null;
			}

			if (isTyping.current && socket.connected) {
				socket.emit("chat:stop-typing", { conversationId });
			}

			isTyping.current = false;
		};
	}, [socket, conversationId]);

	const typingLabel =
		typingRole === "user"
			? "Customer is typing..."
			: typingRole === "admin"
				? "Admin is typing..."
				: null;

	return {
		notifyTyping,
		stopTyping,
		typingLabel,
		isOtherTyping: typingRole !== null,
	};
};
