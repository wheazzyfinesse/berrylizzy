export const COLORS = {
	primary: "#111111",
	secondary: "#666666",
	background: "#FFFFFF",
	surface: "#F7F7F7",
	accent: "#FF4C3B",
	border: "#EEEEEE",
	star: "#ffd700",
	error: "#FF4444",
};

export const CATEGORIES = [
	{ id: 1, name: "Men", icon: "man-outline" },
	{ id: 2, name: "Women", icon: "woman-outline" },
	{ id: 3, name: "Kids", icon: "happy-outline" },
	{ id: 4, name: "Shoes", icon: "footsteps-outline" },
	{ id: 5, name: "Bags", icon: "briefcase-outline" },
	{ id: 6, name: "Others", icon: "grid-outline" },
];

export const PROFILE_MENU = [
	{ id: 1, title: "My Orders", icon: "receipt-outline", route: "/orders" },
	{
		id: 2,
		title: "Shipping Addresses",
		icon: "location-outline",
		route: "/addresses",
	},
	{ id: 4, title: "My Reviews", icon: "star-outline", route: "/reviews" },
	{ id: 5, title: "Settings", icon: "settings-outline", route: "/settings" },
];
export const HOME_MENU = [
	{
		id: 1,
		title: "My Orders",
		route: "/orders",
	},
	{
		id: 2,
		title: "Shipping & Returns",
		route: "/shipping-returns",
	},
	{
		id: 3,
		title: "Contact Us",
		route: "/contact",
	},
	{
		id: 4,
		title: "FAQs",
		route: "/faqs",
	},
	{
		id: 5,
		title: "About Berrylizzy",
		route: "/about",
	},
	{
		id: 6,
		title: "Settings",
		route: "/settings",
	},
] as const;
export const getStatusColor = (status: string) => {
	switch (status) {
		case "placed":
			return "bg-yellow-50 text-yellow-900";
		case "processing":
			return "bg-indigo-50 text-indigo-900";
		case "shipped":
			return "bg-purple-50 text-purple-900";
		case "delivered":
			return "bg-green-50 text-green-900";
		case "cancelled":
			return "bg-red-50 text-red-900";
		default:
			return "bg-gray-50 text-gray-900";
	}
};

type RefundStatus =
	| "not_requested"
	| "initiating"
	| "pending"
	| "processing"
	| "needs-attention"
	| "processed"
	| "failed";

export const getRefundStatuscColor = (
	status: RefundStatus | undefined,
): string | undefined => {
	switch (status) {
		case "processed":
			return "bg-green-100 text-green-700";

		case "failed":
			return "bg-red-100 text-red-700";

		case "pending":
		case "processing":
		case "initiating":
			return "bg-blue-100 text-blue-700";

		case "needs-attention":
			return "bg-orange-100 text-orange-700";

		case "not_requested":
			return "bg-gray-100 text-gray-700";
	}
};
export const formatRefundStatus = (status: RefundStatus | undefined) =>
	(status ?? "not_requested").replaceAll("_", " ").replaceAll("-", " ");
