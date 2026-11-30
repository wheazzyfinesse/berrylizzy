import type { Request, Response } from "express";
import ContactMessage from "../../models/contactMessages.js";

export const updateContactMessageStatus = async (
	req: Request,
	res: Response,
) => {
	try {
		const { status } = req.body;

		const allowedStatuses = ["new", "in_progress", "resolved"];

		if (!allowedStatuses.includes(status)) {
			return res.status(400).json("Invalid message status");
		}

		const contactMessage = await ContactMessage.findByIdAndUpdate(
			req.params.id,
			{ status },
			{
				new: true,
				runValidators: true,
			},
		);

		if (!contactMessage) {
			return res.status(404).json("Message not found");
		}

		return res.status(200).json(contactMessage);
	} catch (error) {
		return res.status(500).json("Failed to update message");
	}
};
