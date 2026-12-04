import { useEffect, useState } from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import type { Socket } from "socket.io-client";

type SupportMode = "ai" | "human";

interface ChatModeAck {
	success: boolean;
	message?: string;
}

interface ChatModeUpdate {
	conversationId: string;
	supportMode: SupportMode;
	assignedAdminId: string | null;
}

interface ChatModeControlsProps {
	socket: Socket;
	conversationId: string;
	isAdmin: boolean;
	userId: string;
	initialSupportMode: SupportMode;
	initialAssignedAdminId: undefined | string | null;
}

const ChatModeControls = ({
	socket,
	conversationId,
	isAdmin,
	userId,
	initialSupportMode,
	initialAssignedAdminId,
}: ChatModeControlsProps) => {
	const [supportMode, setSupportMode] =
		useState<SupportMode>(initialSupportMode);

	const [assignedAdminId, setAssignedAdminId] = useState<
		string | null | undefined
	>(initialAssignedAdminId);

	const [isChangingMode, setIsChangingMode] = useState(false);

	useEffect(() => {
		setSupportMode(initialSupportMode);
		setAssignedAdminId(initialAssignedAdminId);
	}, [initialSupportMode, initialAssignedAdminId]);

	useEffect(() => {
		const handleModeUpdate = (data: ChatModeUpdate) => {
			if (data.conversationId !== conversationId) return;

			setSupportMode(data.supportMode);
			setAssignedAdminId(data.assignedAdminId);
		};

		socket?.on("chat:mode:update", handleModeUpdate);

		return () => {
			socket?.off("chat:mode:update", handleModeUpdate);
		};
	}, [socket, conversationId]);

	const isAssignedToMe = assignedAdminId === userId;

	const isAssignedToAnotherAdmin =
		supportMode === "human" && assignedAdminId !== null && !isAssignedToMe;
	const canTakeOver = supportMode === "ai" && assignedAdminId === null;

	const canRelease = supportMode === "human" && isAssignedToMe;
	const changeSupportMode = () => {
		if (!isAdmin || isChangingMode) return;

		if (!socket.connected) {
			Alert.alert("Connection error", "You are not connected to chat.");
			return;
		}

		if (supportMode === "human" && !isAssignedToMe) {
			Alert.alert(
				"Chat assigned",
				"This conversation is assigned to another admin.",
			);
			return;
		}

		const event = supportMode === "ai" ? "chat:takeover" : "chat:release";

		setIsChangingMode(true);

		socket.emit(event, conversationId, (result: ChatModeAck) => {
			setIsChangingMode(false);

			if (!result.success) {
				Alert.alert(
					"Chat error",
					result.message ?? "Could not change chat mode.",
				);
			}
		});
	};

	if (!isAdmin) return null;

	return (
		<View className="flex-row items-center justify-between px-3 py-2 bg-gray-100">
			<Text className="text-sm text-gray-700">
				{supportMode === "ai"
					? "AI support mode"
					: isAssignedToMe
						? "You are handling this chat"
						: "Human support mode"}
			</Text>

			<TouchableOpacity
				onPress={changeSupportMode}
				disabled={isChangingMode || (!canTakeOver && !canRelease)}
				className={`px-4 py-2 rounded ${
					supportMode === "ai" ? "bg-black" : "bg-red-500"
				} ${
					isChangingMode || isAssignedToAnotherAdmin
						? "opacity-50"
						: "opacity-100"
				}`}
			>
				<Text className="text-white text-sm font-medium">
					{isChangingMode
						? "Please wait..."
						: canTakeOver
							? "Take over chat"
							: canRelease
								? "Release chat"
								: "Assigned to admin"}
				</Text>
			</TouchableOpacity>
		</View>
	);
};

export default ChatModeControls;
