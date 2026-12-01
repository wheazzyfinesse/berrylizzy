import { AdminDashboardStats } from "@/constants/types/admin";
import { baseApi } from "./api";

export const adminApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getAdminDashboardStats: builder.query<AdminDashboardStats, void>({
			query: () => "/admin/dashboard",
			providesTags: ["Order"],
		}),
	}),
});

export const { useGetAdminDashboardStatsQuery } = adminApi;
