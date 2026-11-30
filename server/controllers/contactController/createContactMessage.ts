import type { Request, Response } from "express";
import ContactMessage from "../../models/contactMessages.js";
// import transporter from~~~~ "../../utils/config/transporter.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const sendContactMessage = async (req: Request, res: Response) => {
	try {
		const { name, email, subject, message } = req.body;

		if (
			typeof name !== "string" ||
			typeof email !== "string" ||
			typeof subject !== "string" ||
			typeof message !== "string"
		) {
			return res.status(400).json({
				message: "Invalid contact form data.",
			});
		}

		const cleanName = name.trim();
		const cleanEmail = email.trim().toLowerCase();
		const cleanSubject = subject.trim();
		const cleanMessage = message.trim();

		if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
			return res.status(400).json({
				message: "Please complete all fields.",
			});
		}

		if (!emailPattern.test(cleanEmail)) {
			return res.status(400).json({
				message: "Please provide a valid email address.",
			});
		}

		if (
			cleanName.length > 100 ||
			cleanEmail.length > 254 ||
			cleanSubject.length > 200 ||
			cleanMessage.length > 5000
		) {
			return res.status(400).json({
				message: "One or more fields are too long.",
			});
		}

		// 1. Save enquiry to MongoDB first
		const contact = await ContactMessage.create({
			name: cleanName,
			email: cleanEmail,
			subject: cleanSubject,
			message: cleanMessage,
		});
		if (!contact) {
			return res
				.status(500)
				.json("Unable to submit your message. Please try again.");
		}

		// Message was saved, so submission succeeded
		return res.status(201).json("Your message has been received.");
	} catch (error) {
		console.error("Contact submission failed:", error);

		return res
			.status(500)
			.json("Unable to submit your message. Please try again.");
	}
};
