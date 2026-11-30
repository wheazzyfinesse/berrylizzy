import type { Request, Response } from "express";
import { isValidId } from "../../utils/others/utils.js";
import refreshProductRating from "./refreshProductRating.js";
import Review from "../../models/reviews.js";

const updateProductReview = async (req: Request, res: Response) => {
	const { productId, reviewId } = req.params;
	const { rating, comment = "" } = req.body;

	if (!req.user) return res.status(401).json("Unauthorized");
	if (!isValidId(productId) || !isValidId(reviewId)) {
		return res.status(400).json("Invalid product or review ID");
	}

	if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
		return res.status(400).json("Rating must be a whole number from 1 to 5");
	}

	if (typeof comment !== "string" || comment.length > 2000) {
		return res
			.status(400)
			.json("Review comment must be 2000 characters or fewer");
	}

	const review = await Review.findOneAndUpdate(
		{ _id: reviewId, product: productId, user: req.user._id },
		{ rating, comment: comment.trim() },
		{ new: true, runValidators: true },
	);

	if (!review) return res.status(404).json("Review not found");

	await refreshProductRating(productId);
	return res.status(200).json(review);
};

export default updateProductReview;
