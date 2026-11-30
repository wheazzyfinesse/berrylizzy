import mongoose, { Schema, Types } from "mongoose";

export interface IReview extends mongoose.Document {
	product: Types.ObjectId;
	user: Types.ObjectId;
	rating: number;
	comment: string;
	createdAt: Date;
	updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
	{
		product: {
			type: Schema.Types.ObjectId,
			ref: "Product",
			required: true,
		},
		user: {
			type: Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		rating: {
			type: Number,
			required: true,
			min: 1,
			max: 5,
			validate: {
				validator: Number.isInteger,
				message: "Rating must be a whole number from 1 to 5",
			},
		},
		comment: {
			type: String,
			trim: true,
			maxlength: 2000,
			default: "",
		},
	},
	{ timestamps: true },
);

// One review per user per product; also supports lookups by product and user.
ReviewSchema.index({ product: 1, user: 1 }, { unique: true });

const Review = mongoose.model<IReview>("Review", ReviewSchema);
export default Review;
