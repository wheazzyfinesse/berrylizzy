import type { Request, Response } from "express";
import Review from "../../models/reviews.js";

const getMyReviews = async (req: Request, res: Response) => {
	if (!req.user) return res.status(401).json("Unauthorized");

	try {
		const reviews = await Review.find({ user: req.user._id })
			.populate("product", "name images price")
			.sort({ updatedAt: -1 });

		return res.status(200).json(reviews);
	} catch (error) {
		console.error("Could not load user's reviews:", error);
		return res.status(500).json("Could not load your reviews");
	}
};

export default getMyReviews;
