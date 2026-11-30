import {
	ContactMessageRequest,
	ContactMessageResponse,
	UpdateContactStatusRequest,
} from "@/constants/types";
import { baseApi } from "./api";

export const contactApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		sendContactMessage: builder.mutation<string, ContactMessageRequest>({
			query: (data) => ({
				url: "/contact",
				method: "POST",
				body: data,
			}),
		}),
		getContactMessages: builder.query<ContactMessageResponse[], void>({
			query: () => "/contact",
			providesTags: (result) =>
				result
					? [
							...result.map(({ _id }) => ({
								type: "ContactMessage" as const,
								id: _id,
							})),
							{ type: "ContactMessage", id: "LIST" },
						]
					: [{ type: "ContactMessage", id: "LIST" }],
		}),

		updateContactMessageStatus: builder.mutation<
			ContactMessageResponse,
			UpdateContactStatusRequest
		>({
			query: ({ id, status }) => ({
				url: `/contact/${id}`,
				method: "PUT",
				body: { status },
			}),
			invalidatesTags: (_result, _error, { id }) => [
				{ type: "ContactMessage", id },
				{ type: "ContactMessage", id: "LIST" },
			],
		}),

		deleteContactMessage: builder.mutation<string, string>({
			query: (id) => ({
				url: `/contact/${id}`,
				method: "DELETE",
			}),
			invalidatesTags: (_result, _error, id) => [
				{ type: "ContactMessage", id },
				{ type: "ContactMessage", id: "LIST" },
			],
		}),
	}),
});

export const {
	useSendContactMessageMutation,
	useGetContactMessagesQuery,
	useUpdateContactMessageStatusMutation,
	useDeleteContactMessageMutation,
} = contactApi;
