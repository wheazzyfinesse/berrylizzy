import { ContactMessageResponse } from "./contactMessage";

export type AdminDashboardOrder = {
	_id: string;
	orderNumber: string;
	orderStatus: string;
	paymentStatus: string;
	totalAmount: number;
	createdAt: string;
	orderItems: Array<{
		_id?: string;
		quantity: number;
		productId?: { name: string } | string;
	}>;
	user?: { name?: string; email?: string } | string | null;
};

export type AdminDashboardStats = {
	totalRevenue: number;
	totalOrders: number;
	paidOrders: number;
	pendingPaymentOrders: number;
	pendingFulfillmentOrders: number;
	deliveredOrders: number;
	totalUsers: number;
	customers: number;
	admin: number;
	totalProducts: number;
	activeProducts: number;
	lowStockProducts: number;
	recentOrders: AdminDashboardOrder[];
	totalContactMessages: number;
	recentContactMessages: ContactMessageResponse[];
};
