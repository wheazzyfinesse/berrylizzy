import {
	ChatConversationId,
	ChatConversationResponse,
	ChatMessageResponse,
} from "@/constants/types";
import { baseApi } from "./api";

export const chatMessageApi = baseApi.injectEndpoints({
	overrideExisting: true,
	endpoints: (builder) => ({
		getOrCreateChatConversation: builder.mutation<ChatMessageResponse, void>({
			query: () => ({
				url: "/chat/conversation",
				method: "POST",
			}),
			invalidatesTags: ["Chat"],
		}),
		getChatMessages: builder.query<ChatMessageResponse[], string>({
			query: (conversationId) =>
				`chat/conversations/${conversationId}/messages`,
			providesTags: (_result, _error, conversationId) => [
				{ type: "Chat", id: conversationId },
			],
		}),
		getChatConversations: builder.query<ChatConversationResponse[], void>({
			query: () => `chat/conversations`,
			providesTags: ["Chat"],
		}),
	}),
});

export const {
	useGetChatConversationsQuery,
	useGetChatMessagesQuery,
	useGetOrCreateChatConversationMutation,
} = chatMessageApi;
