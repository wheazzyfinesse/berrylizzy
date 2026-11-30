import type { Request, Response } from "express";
import { isValidId } from "../../utils/others/utils.js";
import Product from "../../models/products.js";
import Order from "../../models/orders.js";
import Review from "../../models/reviews.js";
import refreshProductRating from "./refreshProductRating.js";

const createProductReview = async (req: Request, res: Response) => {
	const { productId } = req.params;
	const { rating, comment = "" } = req.body;

	if (!req.user) return res.status(401).json("Unauthorized");
	if (!isValidId(productId)) return res.status(400).json("Invalid product ID");

	if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
		return res.status(400).json("Rating must be a whole number from 1 to 5");
	}

	if (typeof comment !== "string" || comment.length > 2000) {
		return res
			.status(400)
			.json("Review comment must be 2000 characters or fewer");
	}

	const product = await Product.exists({ _id: productId });
	if (!product) return res.status(404).json("Product not found");

	const purchased = await Order.exists({
		user: req.user._id,
		paymentStatus: "paid",
		orderStatus: { $ne: "cancelled" },
		"orderItems.productId": productId,
	});

	if (!purchased) {
		return res.status(403).json("You can review a product after purchasing it");
	}

	const existingReview = await Review.exists({
		product: productId,
		user: req.user._id,
	});

	if (existingReview) {
		return res.status(409).json("You have already reviewed this product");
	}

	try {
		const review = await Review.create({
			product: productId,
			user: req.user._id,
			rating,
			comment: comment.trim(),
		});

		await refreshProductRating(productId);
		return res.status(201).json(review);
	} catch (error) {
		// Handles two review requests arriving at the same time.
		if ((error as { code?: number }).code === 11000) {
			return res.status(409).json("You have already reviewed this product");
		}
		throw error;
	}
};

export default createProductReview;
