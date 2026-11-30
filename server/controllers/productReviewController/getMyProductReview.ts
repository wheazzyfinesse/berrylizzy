import type { Request, Response } from "express";
import { isValidId } from "../../utils/others/utils.js";
import Review from "../../models/reviews.js";
import Order from "../../models/orders.js";

const getMyProductReview = async (req: Request, res: Response) => {
	const { productId } = req.params;

	if (!isValidId(productId)) {
		return res.status(400).json("Invalid product ID");
	}

	if (!req.user) {
		return res.status(401).json("Unauthorized");
	}

	const [review, paidOrder] = await Promise.all([
		Review.findOne({ product: productId, user: req.user._id }),
		Order.exists({
			user: req.user._id,
			paymentStatus: "paid",
			orderStatus: "delivered",
			"orderItems.productId": productId,
		}),
	]);

	return res.status(200).json({
		review,
		canReview: Boolean(paidOrder) && !review,
	});
};

export default getMyProductReview;
