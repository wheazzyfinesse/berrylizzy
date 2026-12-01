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
	{
		id: 6,
		title: "Chat with customer support",
		icon: "chatbubbles-outline",
		route: "/chat",
	},
];

export const HOME_MENU = [
	{
		id: 1,
		title: "My Orders",
		route: "/orders",
		icon: "receipt-outline",
	},
	{
		id: 2,
		title: "Shipping & Returns",
		route: "/shipping-returns",
		icon: "cube-outline",
	},
	{
		id: 3,
		title: "Contact Us",
		route: "/contact",
		icon: "mail-outline",
	},
	{
		id: 4,
		title: "FAQs",
		route: "/faqs",
		icon: "help-circle-outline",
	},
	{
		id: 5,
		title: "About Berrylizzy",
		route: "/about",
		icon: "information-circle-outline",
	},
	{
		id: 6,
		title: "Chat with Us",
		route: "/chat",
		icon: "chatbubbles-outline",
	},
	{
		id: 7,
		title: "Settings",
		route: "/settings",
		icon: "settings-outline",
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

export const SECTIONS = [
	{
		title: "Shipping & Delivery",
		icon: "car-outline",
		items: [
			{
				q: "Where do you deliver?",
				a: "We deliver to [CONFIRM DELIVERY COUNTRIES AND REGIONS]. Delivery availability may depend on the destination and the products ordered.",
			},
			{
				q: "How long does delivery take?",
				a: "Estimated delivery times depend on your location and the shipping method selected at checkout. Processing time and transit time are separate.",
			},
			{
				q: "How much does shipping cost?",
				a: "Shipping costs are calculated at checkout based on your delivery address, order weight and selected shipping method. Any free-shipping threshold must be confirmed.",
			},
			{
				q: "Can I change my delivery address?",
				a: "Contact our customer support as soon as possible. Address changes may not be possible once your order has been dispatched.",
			},
			{
				q: "What happens if I am not home?",
				a: "The courier may attempt another delivery, leave instructions for collection or contact you to arrange a new delivery. This depends on the courier's procedures.",
			},
			{
				q: "My order says delivered, but I haven't received it.",
				a: "Check with household members, neighbours and your designated delivery location. If you still cannot locate the parcel, contact us so we can investigate with the courier.",
			},
			{
				q: "Can my delivery be delayed?",
				a: "Yes. Weather conditions, public holidays, courier disruptions and other unforeseen circumstances can affect delivery. We will provide available tracking information.",
			},
		],
	},
	{
		title: "Order Tracking",
		icon: "location-outline",
		items: [
			{
				q: "How do I track my order?",
				a: "Once your order has been dispatched, you should receive a shipping confirmation containing tracking information, where available.",
			},
			{
				q: "My tracking number isn't working.",
				a: "Tracking information may take some time to become active after dispatch. If it remains unavailable, contact customer support.",
			},
			{
				q: "My tracking hasn't updated.",
				a: "Courier tracking may not update at every stage of transportation. If there has been an unusually long delay, contact us for assistance.",
			},
		],
	},
	{
		title: "Returns & Exchanges",
		icon: "refresh-outline",
		items: [
			{
				q: "Can I return an item?",
				a: "Returns are subject to our confirmed return policy and applicable consumer protection laws. Please contact us before sending an item back.",
			},
			{
				q: "How many days do I have to return an item?",
				a: "Our return period is [CONFIRM RETURN PERIOD]. Your statutory consumer rights remain unaffected.",
			},
			{
				q: "What condition must returned items be in?",
				a: "Items should be returned in their appropriate condition, with original packaging and labels where possible. Any limitations must comply with applicable consumer law.",
			},
			{
				q: "Can I exchange an item for another size?",
				a: "Contact us to check availability. Exchanges may be handled through a return and a new order, depending on stock and our exchange procedure.",
			},
			{
				q: "Can I return sale items?",
				a: "Sale items remain subject to applicable statutory rights. Any additional voluntary return restrictions will be stated in our confirmed policy.",
			},
			{
				q: "Who pays for return shipping?",
				a: "Return shipping costs depend on the reason for the return and applicable consumer law. Our confirmed returns policy will explain the arrangements.",
			},
		],
	},
	{
		title: "Refunds & Payments",
		icon: "wallet-outline",
		items: [
			{
				q: "How long do refunds take?",
				a: "Refund processing depends on the reason for the refund, the payment method and applicable legal deadlines. Your payment provider may require additional processing time.",
			},
			{
				q: "How will I receive my refund?",
				a: "Refunds are generally made using the original payment method, subject to applicable law and payment provider requirements.",
			},
			{
				q: "Can I cancel my order?",
				a: "Yes, orders can be cancelled from your orders page in your profile. Once an order has been dispatched, cancellation may no longer be possible, although you may have a right of withdrawal, contact us immediately. A delievered order can not be cancelled, check return policy",
			},
			{
				q: "I was charged but received no confirmation.",
				a: "Check your email, including your spam folder. If you cannot find an order confirmation, contact us with your payment reference so we can investigate.",
			},
		],
	},
	{
		title: "Damaged, Missing & Incorrect Items",
		icon: "alert-circle-outline",
		items: [
			{
				q: "My item arrived damaged.",
				a: "Please contact us as soon as possible with your order number, a description of the damage and photographs. We will assess the issue and explain the available remedies.",
			},
			{
				q: "I received the wrong item.",
				a: "Contact customer support with your order number and photographs of the item received. We will investigate and arrange an appropriate solution.",
			},
			{
				q: "An item is missing from my order.",
				a: "Check your order confirmation and parcel contents. Contact us if an item is missing so we can investigate.",
			},
			{
				q: "The item is defective after use.",
				a: "Products are covered by applicable statutory conformity and consumer protection rights. Contact us with details of the problem.",
			},
		],
	},
	{
		title: "International Orders & Customs",
		icon: "globe-outline",
		items: [
			{
				q: "Will I pay customs duties?",
				a: "Depending on the destination, customs duties, import taxes or other charges may apply. Responsibility for these charges must be clearly stated at checkout and in our international shipping policy.",
			},
			{
				q: "Can international orders be returned?",
				a: "International returns are subject to our confirmed return arrangements and applicable consumer laws. Contact us before sending your parcel.",
			},
		],
	},
] as const;

export const FAQ_DATA = [
	{
		title: "About Berrylizzy",
		icon: "storefront-outline",
		items: [
			{
				q: "What is Berrylizzy?",
				a: "Berrylizzy is a kidswear brand offering clothing and fashion essentials for children.",
			},
			{
				q: "What age groups do you cater for?",
				a: "Our collections cater to [CONFIRM AGE RANGE]. Check individual product descriptions for available sizes.",
			},
			{
				q: "Where is Berrylizzy based?",
				a: "Berrylizzy is based in [CONFIRM BUSINESS LOCATION].",
			},
			{
				q: "How can I contact Berrylizzy?",
				a: "You can reach our customer support team through [CONFIRM CONTACT CHANNELS].",
			},
		],
	},
	{
		title: "Products & Sizing",
		icon: "shirt-outline",
		items: [
			{
				q: "How do I choose the right size?",
				a: "Check the size guide available on our website. We recommend comparing your child's measurements with the measurements provided rather than relying solely on age.",
			},
			{
				q: "Are your clothes true to size?",
				a: "Sizing can vary between styles and manufacturers. Please refer to the individual product description and size guide.",
			},
			{
				q: "What materials are your clothes made from?",
				a: "Fabric composition and care information are provided in individual product descriptions.",
			},
			{
				q: "How do I wash and care for my items?",
				a: "Always follow the care instructions on the garment label. Different fabrics may require different washing temperatures and treatments.",
			},
			{
				q: "Will an item look exactly like its pictures?",
				a: "We aim to display products as accurately as possible. However, colours may appear slightly different depending on screen settings and lighting.",
			},
			{
				q: "Will sold-out products be restocked?",
				a: "Restocking depends on product availability. Contact us or check the product page for updates.",
			},
		],
	},
	{
		title: "Orders & Shopping",
		icon: "bag-handle-outline",
		items: [
			{
				q: "Do I need an account to shop?",
				a: "Account requirements depend on the checkout options available on our website. [CONFIRM GUEST CHECKOUT AVAILABILITY].",
			},
			{
				q: "How do I place an order?",
				a: "Browse our collections, select your preferred products and sizes, add them to your cart, and proceed to checkout.",
			},
			{
				q: "Can I change my order after placing it?",
				a: "Contact us immediately if you need to change an order. Changes may not be possible once processing or dispatch has begun.",
			},
			{
				q: "I haven't received an order confirmation.",
				a: "Check your spam or junk folder first. If you still cannot find it, contact customer support with your payment details.",
			},
			{
				q: "Can I place multiple orders?",
				a: "Yes. Each completed checkout creates a separate order. Combining shipments may not be possible.",
			},
			{
				q: "Can I purchase a gift for someone?",
				a: "Yes, you can order for another recipient by providing their delivery details at checkout, where supported.",
			},
		],
	},
	{
		title: "Payments & Security",
		icon: "card-outline",
		items: [
			{
				q: "What payment methods do you accept?",
				a: "Available payment methods are displayed during checkout. [CONFIRM ACCEPTED PAYMENT METHODS].",
			},
			{
				q: "Is my payment information secure?",
				a: "Payments are processed using the payment services integrated into our checkout. We do not recommend sharing card details or passwords with anyone.",
			},
			{
				q: "Why was my payment declined?",
				a: "A payment may be declined because of insufficient funds, incorrect details, bank security checks or payment provider restrictions. Contact your bank or try another available method.",
			},
			{
				q: "Can I get an invoice for my order?",
				a: "Contact customer support if you need an invoice or purchase documentation.",
			},
		],
	},
	{
		title: "My Account",
		icon: "person-circle-outline",
		items: [
			{
				q: "How do I create an account?",
				a: "Use the registration option on our website and follow the instructions to create your account.",
			},
			{
				q: "I forgot my password. What should I do?",
				a: "Use the Forgot Password option on the sign-in page to reset your password.",
			},
			{
				q: "How can I update my personal details?",
				a: "Sign in and visit your account profile to update the information available for editing.",
			},
			{
				q: "How do I delete my account?",
				a: "Contact customer support to request account deletion. Certain transaction records may need to be retained where required by law.",
			},
			{
				q: "How do I unsubscribe from marketing emails?",
				a: "Use the unsubscribe link included in our marketing emails or update your communication preferences where available.",
			},
		],
	},
	{
		title: "Promotions & Discounts",
		icon: "pricetag-outline",
		items: [
			{
				q: "Do you offer discount codes?",
				a: "Promotional codes may be offered through our website or official communication channels.",
			},
			{
				q: "How do I use a discount code?",
				a: "Enter your valid promotional code in the designated field during checkout before completing your purchase.",
			},
			{
				q: "Why isn't my discount code working?",
				a: "Check its expiry date, eligibility requirements, minimum purchase value and any product exclusions.",
			},
			{
				q: "Can I combine multiple discount codes?",
				a: "Discount combination rules depend on the terms of each promotion. Check the promotion details before checkout.",
			},
		],
	},
	{
		title: "Privacy & Customer Support",
		icon: "shield-checkmark-outline",
		items: [
			{
				q: "How is my personal information used?",
				a: "Personal information is handled according to our Privacy Policy and applicable data protection laws.",
			},
			{
				q: "How can I report a problem with the website?",
				a: "Contact customer support and describe the issue. Screenshots and relevant order information can help us investigate.",
			},
			{
				q: "What should I do if I receive suspicious messages?",
				a: "Do not share passwords, verification codes or payment information. Contact us through our official communication channels to verify the message.",
			},
		],
	},
];
