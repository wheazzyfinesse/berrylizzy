import express from "express";
import releaseCronJobs from "../controllers/otherControllers/releaseCronJobs.js";
import { authorize, getMe, protect } from "../middleware/auth.js";
import getDashboardStats from "../controllers/adminControllers/getDashboardStats.js";
import { clerkWebhook } from "../controllers/webhookController/clerkWebhook.js";
import { paystackWebhook } from "../controllers/webhookController/paystackWebhook.js";

const otherRouter = express.Router();

// Cron Jobs
otherRouter.get("/cron/release-expired-orders", releaseCronJobs);
// Admin dashboard statistics
otherRouter.get(
	"/admin/dashboard",
	protect,
	authorize("admin"),
	getDashboardStats,
);
// Paystack webhook
otherRouter.post(
	"/paystack/webhook",
	express.raw({ type: "application/json" }),
	paystackWebhook,
);
// Vlerk webhook
otherRouter.post(
	"/clerk/webhook",
	express.raw({ type: "application/json" }),
	clerkWebhook,
);
// Auth
otherRouter.get("/auth/me", protect, getMe);

export default otherRouter;
