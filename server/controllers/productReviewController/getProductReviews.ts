import type { Request, Response } from "express";
import { isValidId } from "../../utils/others/utils.js";
import Review from "../../models/reviews.js";

const getProductReviews = async (req: Request, res: Response) => {
	const { productId } = req.params;

	if (!isValidId(productId)) {
		return res.status(400).json("Invalid product ID");
	}

	const reviews = await Review.find({ product: productId })
		.populate("user", "name image")
		.sort({ createdAt: -1 });

	return res.status(200).json(reviews);
};

export default getProductReviews;
