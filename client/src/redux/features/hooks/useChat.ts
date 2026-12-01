import { ChatHisory } from "@/constants/types";
import { chatApi } from "@/redux/features/apis/chatApi";
import { useAppDispatch } from "@/redux/lib/hooks";
import { useCallback } from "react";

export const useChatCache = (conversationId: string) => {
	const dispatch = useAppDispatch();

	const updateChatCache = useCallback(
		(message: ChatHisory) => {
			dispatch(
				chatApi.util.updateQueryData(
					"getChatHistory",
					conversationId,
					(draft) => {
						console.log("Cache exists. Current messages:", draft.length);

						const exists = draft.some((item) => item._id === message._id);

						if (!exists) {
							draft.push(message);
						}
					},
				),
			);
		},
		[dispatch, conversationId],
	);

	return { updateChatCache };
};
