import type { Request, Response } from "express";
import { isValidId } from "../../utils/others/utils.js";
import Review from "../../models/reviews.js";
import refreshProductRating from "./refreshProductRating.js";

const deleteProductReview = async (req: Request, res: Response) => {
	const { productId, reviewId } = req.params;

	if (!req.user) return res.status(401).json("Unauthorized");
	if (!isValidId(productId) || !isValidId(reviewId)) {
		return res.status(400).json("Invalid product or review ID");
	}

	const review = await Review.findOneAndDelete({
		_id: reviewId,
		product: productId,
		user: req.user._id,
	});

	if (!review) return res.status(404).json("Review not found");

	await refreshProductRating(productId);
	return res.status(200).json({ success: true });
};

export default deleteProductReview;
