import { Types } from "mongoose";
import Product from "../../models/products.js";
import Review from "../../models/reviews.js";

const refreshProductRating = async (productId: string) => {
	const [summary] = await Review.aggregate([
		{ $match: { product: new Types.ObjectId(productId) } },
		{
			$group: {
				_id: null,
				average: { $avg: "$rating" },
				count: { $sum: 1 },
			},
		},
	]);

	await Product.updateOne(
		{ _id: productId },
		{
			$set: {
				"ratings.average": summary ? Math.round(summary.average * 10) / 10 : 0,
				"ratings.count": summary?.count ?? 0,
			},
		},
	);
};

export default refreshProductRating;
