export type ID = string;

export type ISODateString = string;

export const SIZE_OPTIONS = ["S", "M", "L", "XL", "XXL"] as const;

export type AddressType = "Home" | "Office" | "Work" | "Other";

export const addressTypes: AddressType[] = ["Home", "Work", "Other"];

export type MenuModalProps = {
	menuVisible: boolean;
	closeMenu: () => void;
};

export type UserRole = "user" | "admin";

export type EmailPreferences = {
	marketing?: boolean;
};

export interface BaseEntity {
	_id: ID;
	createdAt: ISODateString;
	updatedAt: ISODateString;
}

export interface PaginationParams {
	page?: number;
	limit?: number;
}

export interface PaginationMeta {
	page: number;
	limit: number;
	total: number;
	totalPages: number;
	hasNextPage: boolean;
	hasPreviousPage: boolean;
}

export type HeaderProps = {
	title?: string;
	showBack?: boolean;
	showSearch?: boolean;
	showCart?: boolean;
	showMenu?: boolean;
	showLogo?: boolean;
};
