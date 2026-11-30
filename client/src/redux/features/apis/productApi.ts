import {
	Product,
	ID,
	ProductApiResponse,
	ProductFilters,
	Review,
	MyProductReview,
	SaveReviewInput,
	UpdateReviewInput,
	MyReview,
} from "@/constants/types";
import { baseApi } from "./api";

export type UpdateProduct = { id: string; formData: FormData };

export const productsApi = baseApi.injectEndpoints({
	overrideExisting: true,
	endpoints: (builder) => ({
		// QUERIES
		getProducts: builder.query<ProductApiResponse, ProductFilters | void>({
			query: (args) => ({
				url: "/products",
				params: {
					...args,
				},
			}),
			providesTags: (result) =>
				result
					? [
							...result.products.map((product) => ({
								type: "Product" as const,
								id: product._id,
							})),
							"Product",
						]
					: ["Product"],
		}),
		getProduct: builder.query<Product, ID>({
			query: (id) => `/products/${id}`,
			providesTags: (r, e, id) => [{ type: "Product", id }],
		}),

		// MUTATIONS
		createProduct: builder.mutation<Product, FormData>({
			query: (body) => ({ url: "/products", method: "POST", body }),
			invalidatesTags: ["Product"],
		}),
		updateProduct: builder.mutation<Product, UpdateProduct>({
			query: ({ id, formData }) => ({
				url: `/products/${id}`,
				method: "PUT",
				body: formData,
			}),
			invalidatesTags: (r, e, { id }) => [{ type: "Product", id }, "Product"],
		}),
		deleteProduct: builder.mutation<{ success: boolean }, string>({
			query: (id) => ({ url: `/products/${id}`, method: "DELETE" }),
			invalidatesTags: ["Product"],
		}),

		getProductReviews: builder.query<Review[], string>({
			query: (productId) => `/products/${productId}/reviews`,
			providesTags: (reviews, _error, productId) => [
				{ type: "Review", id: `PRODUCT-${productId}` },
				...(reviews ?? []).map((review) => ({
					type: "Review" as const,
					id: review._id,
				})),
			],
		}),

		getMyProductReview: builder.query<MyProductReview, string>({
			query: (productId) => `/products/${productId}/reviews/mine`,
			providesTags: (_result, _error, productId) => [
				{ type: "Review", id: `MINE-${productId}` },
			],
		}),
		getMyReviews: builder.query<MyReview[], void>({
			query: () => `/products/reviews/mine`,
			providesTags: ["Review"],
		}),

		createProductReview: builder.mutation<
			Review,
			{ productId: string; data: SaveReviewInput }
		>({
			query: ({ productId, data }) => ({
				url: `/products/${productId}/reviews`,
				method: "POST",
				body: data,
			}),
			invalidatesTags: (_result, _error, { productId }) => [
				{ type: "Review", id: `PRODUCT-${productId}` },
				{ type: "Review", id: `MINE-${productId}` },
			],
		}),

		updateProductReview: builder.mutation<
			Review,
			{ productId: string } & UpdateReviewInput
		>({
			query: ({ productId, reviewId, rating, comment }) => ({
				url: `/products/${productId}/reviews/${reviewId}`,
				method: "PATCH",
				body: { rating, comment },
			}),
			invalidatesTags: (_result, _error, { productId, reviewId }) => [
				{ type: "Review", id: `PRODUCT-${productId}` },
				{ type: "Review", id: `MINE-${productId}` },
				{ type: "Review", id: reviewId },
			],
		}),

		deleteProductReview: builder.mutation<
			{ success: boolean },
			{ productId: string; reviewId: string }
		>({
			query: ({ productId, reviewId }) => ({
				url: `/products/${productId}/reviews/${reviewId}`,
				method: "DELETE",
			}),
			invalidatesTags: (_result, _error, { productId, reviewId }) => [
				{ type: "Review", id: `PRODUCT-${productId}` },
				{ type: "Review", id: `MINE-${productId}` },
				{ type: "Review", id: reviewId },
			],
		}),
	}),
});

export const {
	useGetProductsQuery,
	useGetProductQuery,
	useCreateProductMutation,
	useUpdateProductMutation,
	useDeleteProductMutation,
	useCreateProductReviewMutation,
	useGetMyProductReviewQuery,
	useGetMyReviewsQuery,
	useGetProductReviewsQuery,
	useDeleteProductReviewMutation,
	useUpdateProductReviewMutation,
} = productsApi;
