import { ChatConversation, ChatHisory } from "@/constants/types";
import { baseApi } from "./api";

export const chatApi = baseApi.injectEndpoints({
	overrideExisting: true,
	endpoints: (builder) => ({
		getOrCreateChatConversation: builder.mutation<ChatConversation, void>({
			query: () => ({
				url: "/chat/conversation",
				method: "POST",
			}),
			invalidatesTags: [{ type: "Chat", id: "list" }],
		}),
		getChatHistory: builder.query<ChatHisory[], string>({
			query: (conversationId) => `chat/conversations/${conversationId}/history`,
			providesTags: (_result, _error, conversationId) => [
				{ type: "Chat", id: conversationId },
			],
		}),
		getChatConversations: builder.query<ChatConversation[], void>({
			query: () => `chat/conversations`,
			providesTags: [{ type: "Chat", id: "list" }],
		}),
		getChatConversationById: builder.query<ChatConversation, string>({
			query: (conversationId) => `/chat/conversations/${conversationId}`,
		}),
	}),
});

export const {
	useGetChatConversationsQuery,
	useGetChatHistoryQuery,
	useGetOrCreateChatConversationMutation,
	useGetChatConversationByIdQuery,
} = chatApi;
