import mongoose, { Schema } from "mongoose";
import type { IContactMessage } from "../types/index.js";

const contactMessageSchema = new Schema<IContactMessage>(
	{
		name: {
			type: String,
			required: true,
			trim: true,
			maxlength: 100,
		},
		email: {
			type: String,
			required: true,
			trim: true,
			lowercase: true,
			maxlength: 254,
		},
		subject: {
			type: String,
			required: true,
			trim: true,
			maxlength: 200,
		},
		message: {
			type: String,
			required: true,
			trim: true,
			maxlength: 5000,
		},
		status: {
			type: String,
			enum: ["new", "in_progress", "resolved"],
			default: "new",
		},
		adminEmailSent: {
			type: Boolean,
			default: false,
		},
		adminEmailError: {
			type: String,
			default: undefined,
		},
	},
	{
		timestamps: true,
	},
);

contactMessageSchema.index({ status: 1, createdAt: -1 });

const ContactMessage = mongoose.model("ContactMessage", contactMessageSchema);

export default ContactMessage;
