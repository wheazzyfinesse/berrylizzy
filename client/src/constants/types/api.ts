import { Platform } from "react-native";
import { ID } from "./common";

export interface ApiResponse<T> {
	success: boolean;
	message?: string;
	data: T;
}

export interface ApiListResponse<T> {
	success: boolean;
	message?: string;
	data: T[];
}

export interface ApiPaginationResponse<T> {
	success: boolean;
	message?: string;
	data: T[];
	pagination: {
		page: number;
		limit: number;
		total: number;
		totalPages: number;
	};
}

export interface DeleteResponse {
	success: boolean;
	message: string;
}

export interface EntityIdParams {
	id: ID;
}

export const API_URL = process.env.EXPO_PUBLIC_API_URL;

// export const API_URL = Platform.select({
// 	android: process.env.EXPO_PUBLIC_API_URL_ANDROID,
// 	ios: process.env.EXPO_PUBLIC_API_URL_IOS,
// 	default: process.env.DEFAULT_API_URL,
// });
