const calculateTotal = (price: number, quantity: number) => {
	if (
		!Number.isNaN(price) ||
		!Number.isNaN(quantity) ||
		!Number.isFinite(price) ||
		!Number.isFinite(quantity) ||
		price < 0 ||
		quantity < 0
	) {
		throw new Error("Price and quantity must be finite, non-negative numbers");
	}
	return price * quantity;
};

export default calculateTotal;
