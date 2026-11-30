import { type Request, type Response } from "express";
import ContactMessage from "../../models/contactMessages.js";

// Get Single Product
// GET /api/products/:id
const getContactMessage = async (req: Request, res: Response) => {
	try {
		const messages = await ContactMessage.find();
		if (!messages) {
			return res.status(404).json("Product not found");
		}
		res.json(messages);
	} catch (error: any) {
		res.status(500).json(error.message);
	}
};

export default getContactMessage;
