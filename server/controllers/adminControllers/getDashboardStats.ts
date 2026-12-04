import type { Request, Response } from "express";
import Order from "../../models/orders.js";
import Product from "../../models/products.js";
import User from "../../models/Users.js";
import ContactMessage from "../../models/contactMessages.js";

const getDashboardStats = async (_req: Request, res: Response) => {
	try {
		const [
			totalOrders,
			paidOrders,
			pendingPaymentOrders,
			pendingFulfillmentOrders,
			deliveredOrders,
			totalUsers,
			customers,
			admin,
			totalProducts,
			activeProducts,
			lowStockProducts,
			revenueResult,
			recentOrders,
			totalContactMessages,
			recentContactMessages,
		] = await Promise.all([
			Order.countDocuments(),
			Order.countDocuments({ paymentStatus: "paid" }),
			Order.countDocuments({ paymentStatus: "pending" }),
			Order.countDocuments({ orderStatus: { $in: ["placed", "processing"] } }),
			Order.countDocuments({ orderStatus: { $eq: "delivered" } }),
			User.countDocuments(),
			User.countDocuments({ role: { $eq: "user" } }),
			User.countDocuments({ role: { $ne: "user" } }),
			Product.countDocuments(),
			Product.countDocuments({ isActive: { $ne: false } }),
			Product.countDocuments({ isActive: { $ne: false }, stock: { $lte: 5 } }),
			Order.aggregate([
				{ $match: { paymentStatus: "paid" } },
				{ $group: { _id: null, total: { $sum: "$totalAmount" } } },
			]),
			Order.find()
				.populate("user", "name email")
				.populate("orderItems.productId", "name")
				.sort({ createdAt: -1 })
				.limit(5)
				.lean(),
			ContactMessage.countDocuments(),
			ContactMessage.find().sort({ createdAt: -1 }).limit(5),
		]);
		return res.status(200).json({
			totalRevenue: revenueResult[0]?.total ?? 0,
			totalOrders,
			paidOrders,
			pendingPaymentOrders,
			pendingFulfillmentOrders,
			deliveredOrders,
			admin,
			customers,
			totalUsers,
			totalProducts,
			activeProducts,
			lowStockProducts,
			recentOrders,
			totalContactMessages,
			recentContactMessages,
		});
	} catch (error) {
		console.error("Could not load admin dashboard statistics:", error);
		return res.status(500).json("Could not load dashboard statistics");
	}
};

export default getDashboardStats;
