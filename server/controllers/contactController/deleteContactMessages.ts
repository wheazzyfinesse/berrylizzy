import type { Request, Response } from "express";
import ContactMessage from "../../models/contactMessages.js";

const deleteContactMessage = async (req: Request, res: Response) => {
	try {
		if (!req.params.id) {
			return res.status(404).json("Could not delete, message not found");
		}
		await ContactMessage.findByIdAndDelete(req.params.id);
		return res.status(200).json("Message deleted successfully");
	} catch (error) {
		return res.status(500).json("Failed to delete");
	}
};

export default deleteContactMessage;
