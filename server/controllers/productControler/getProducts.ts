import { type Request, type Response } from "express";
import Product from "../../models/products.js";

// GET /api/products
const getProducts = async (req: Request, res: Response) => {
	try {
		const {
			page = "1",
			limit = "10",
			search,
			category,
			minPrice,
			maxPrice,
			brand,
			minRating,
			inStock,
			featured,
			sort = "latest",
		} = req.query;

		// Pagination
		const currentPage = Math.max(1, Number(page) || 1);
		const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

		const skip = (currentPage - 1) * pageSize;

		// Base filter
		const filter: Record<string, any> = {
			isActive: true,
		};

		// Category filter
		if (typeof category === "string" && category.trim()) {
			filter.category = category;
		}

		// Brand filter
		if (typeof brand === "string" && brand.trim()) {
			filter.brand = brand;
		}

		// Price range
		if (minPrice !== undefined || maxPrice !== undefined) {
			filter.price = {};

			if (minPrice !== undefined) {
				filter.price.$gte = Math.max(0, Number(minPrice));
			}

			if (maxPrice !== undefined) {
				filter.price.$lte = Number(maxPrice);
			}
		}

		// Minimum rating
		if (minRating !== undefined) {
			filter.rating = {
				$gte: Number(minRating),
			};
		}

		// Stock availability
		if (inStock === "true") {
			filter.countInStock = { $gt: 0 };
		} else if (inStock === "false") {
			filter.countInStock = { $lte: 0 };
		}

		// Featured products
		if (featured === "true") {
			filter.isFeatured = true;
		}

		// Text search
		if (typeof search === "string" && search.trim()) {
			const escapedSearch = search
				.trim()
				.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

			const searchRegex = new RegExp(escapedSearch, "i");

			filter.$or = [{ name: searchRegex }, { description: searchRegex }];
		}

		// Sorting
		const sortOptions: Record<string, Record<string, 1 | -1>> = {
			latest: { createdAt: -1 },
			oldest: { createdAt: 1 },
			priceAsc: { price: 1 },
			priceDesc: { price: -1 },
			nameAsc: { name: 1 },
			nameDesc: { name: -1 },
			rating: { rating: -1 },
		};

		const sortBy =
			typeof sort === "string" && sort in sortOptions
				? sortOptions[sort]
				: sortOptions.latest;

		// Query database
		const [total, products] = await Promise.all([
			Product.countDocuments(filter),
			Product.find(filter).sort(sortBy).skip(skip).limit(pageSize),
		]);

		res.status(200).json({
			products,
			pagination: {
				total,
				page: currentPage,
				limit: pageSize,
				pages: Math.ceil(total / pageSize),
				hasNextPage: currentPage < Math.ceil(total / pageSize),
				hasPrevPage: currentPage > 1,
			},
		});
	} catch (error: unknown) {
		const message =
			error instanceof Error ? error.message : "Failed to fetch products";

		res.status(500).json({ message });
	}
};

export default getProducts;
