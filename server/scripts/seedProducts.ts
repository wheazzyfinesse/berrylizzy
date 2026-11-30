import Product from "../models/products.js";
import { dummyProducts } from "../utils/others/dummyProduct.js";

export const seedProducts = async () => {
	try {
		const products = await Product.find();
		if (products.length === 0) {
			await Product.insertMany(dummyProducts);

			console.log("Products added");
		} else {
			console.log("Products already exist");
		}
	} catch (error) {
		console.error("Seeding Error:", error);
	}
};
