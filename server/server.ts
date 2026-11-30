import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectToMongoDB } from "./utils/config/mongodb.js";
import { clerkMiddleware } from "@clerk/express";
import { clerkWebhook } from "./controllers/webhooks/clerkWebhook.js";
import makeAdmin from "./scripts/makeAdmin.js";
import ProductRouter from "./routes/productRoutes.js";
import OrderRouter from "./routes/orderRoutes.js";
import AddressRouter from "./routes/addressRoutes.js";
import { authorize, getMe, protect } from "./middleware/auth.js";
import releaseExpiredOrderReservations from "./controllers/orderControllers/releaseExpiredOrderReservations.js";
import { paystackWebhook } from "./controllers/webhooks/paystackWebhook.js";
import { seedProducts } from "./scripts/seedProducts.js";
import getDashboardStats from "./controllers/admin/getDashboardStats.js";
import { sendContactMessage } from "./controllers/contactController/createContactMessage.js";
import ContactRouter from "./routes/contactRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
await connectToMongoDB();
app.post(
	"/api/paystack/webhook",
	express.raw({ type: "application/json" }),
	paystackWebhook,
);
app.post(
	"/api/clerk/webhook",
	express.raw({ type: "application/json" }),
	clerkWebhook,
);

// Middleware
app.use(clerkMiddleware());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
// Product routes
app.use("/api/products", ProductRouter);

// Order routes
app.use("/api/orders", OrderRouter);

// Address routes
app.use("/api/addresses", AddressRouter);

// Contact message routes
app.use("/api/contact", ContactRouter);

// Auth route
app.get("/api/auth/me", protect, getMe);

// Admin dashboard statistics
app.get("/api/admin/dashboard", protect, authorize("admin"), getDashboardStats);

app.get("/api/cron/release-expired-orders", async (req, res) => {
	const cronSecret = process.env.CRON_SECRET;

	if (!cronSecret || req.headers.authorization !== `Bearer ${cronSecret}`) {
		return res.status(401).json("Unauthorized");
	}

	try {
		const releasedCount = await releaseExpiredOrderReservations();

		return res.status(200).json({
			success: true,
			releasedCount,
		});
	} catch (error) {
		console.error("Expired order cleanup failed:", error);
		return res.status(500).json("Expired order cleanup failed");
	}
});

await makeAdmin();
await seedProducts();

// Start server
app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
