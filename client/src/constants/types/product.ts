import { Category } from "./category";
import type { BaseEntity, ID, PaginationParams, SIZE_OPTIONS } from "./common";

export type SizeOption = (typeof SIZE_OPTIONS)[number];

export interface Product extends BaseEntity {
	name: string;
	description: string;
	price: number;
	comparePrice?: number;
	images: string[];
	sizes: SizeOption;
	category: Category | ID;
	stock: number;
	ratings: Rating;
	isFeatured: boolean;
	isActive: boolean;
}
export type CategoryType =
	"Men" | "Women" | "Kids" | "Shoes" | "Bags" | "Other";

export type SortOption =
	| "latest"
	| "oldest"
	| "priceAsc"
	| "priceDesc"
	| "nameAsc"
	| "nameDesc"
	| "rating";

export interface ProductFilters extends PaginationParams {
	category?: CategoryType;
	page?: number;
	limit?: number;
	search?: string;
	sort?: SortOption;
	featured?: boolean;
}

export type CreateProductInput = Omit<Product, "_id" | "createdAt">;

export type UpdateProductInput = Partial<CreateProductInput>;

export interface ProductCardProps {
	product: Product;
}
export interface ProductApiResponse {
	products: Product[];
	pagination: {
		total: number;
		page: number;
		pages: number;
		limit?: number;
		hasNextPage: boolean;
		hasPrevPage: boolean;
	};
}

export type Review = {
	_id: string;
	product: Product;
	user: {
		_id: string;
		name: string;
		image?: string;
	};
	rating: number;
	comment: string;
	createdAt: string;
	updatedAt: string;
};

export type MyProductReview = {
	canReview: boolean;
	review: Review | null;
};
export type MyReview = {
	_id: string;
	rating: number;
	comment: string;
	createdAt: string;
	updatedAt: string;
	product: {
		_id: string;
		name: string;
		images: string[];
		price: number;
	} | null;
};

export type SaveReviewInput = {
	rating: number;
	comment: string;
};

export type UpdateReviewInput = SaveReviewInput & {
	reviewId: string;
};

export interface Rating {
	average: number;
	count: number;
}
