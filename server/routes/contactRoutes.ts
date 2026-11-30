import express from "express";
import { sendContactMessage } from "../controllers/contactController/createContactMessage.js";
import getContactMessage from "../controllers/contactController/getContactMessages.js";
import deleteContactMessage from "../controllers/contactController/deleteContactMessages.js";
import { authorize, protect } from "../middleware/auth.js";
import { updateContactMessageStatus } from "../controllers/contactController/updateContactMessage.js";

const ContactRouter = express.Router();

// Send Contact Message Route
ContactRouter.post("/", sendContactMessage);
ContactRouter.get("/", protect, authorize("admin"), getContactMessage);
ContactRouter.put(
	"/:id",
	protect,
	authorize("admin"),
	updateContactMessageStatus,
);
ContactRouter.delete("/:id", protect, authorize("admin"), deleteContactMessage);

export default ContactRouter;
