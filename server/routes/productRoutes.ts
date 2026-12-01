import express from "express";

import { authorize, protect } from "../middleware/auth.js";
import upload from "../middleware/upload.js";
import getProducts from "../controllers/productControler/getProducts.js";
import getProduct from "../controllers/productControler/getProduct.js";
import createProduct from "../controllers/productControler/createProduct.js";
import updateProduct from "../controllers/productControler/updateProduct.js";
import deleteProduct from "../controllers/productControler/deleteProduct.js";
import getProductReviews from "../controllers/productReviewController/getProductReviews.js";
import getMyProductReview from "../controllers/productReviewController/getMyProductReview.js";
import createProductReview from "../controllers/productReviewController/createProductReview.js";
import updateProductReview from "../controllers/productReviewController/updateProductReview.js";
import deleteProductReview from "../controllers/productReviewController/deleteProductReview.js";
import getMyReviews from "../controllers/productReviewController/getMyReviews.js";

const ProductRouter = express.Router();

// Get products
ProductRouter.get("/", getProducts);

// Get my reviews
ProductRouter.get("/reviews/mine", protect, getMyReviews);
// Get product
ProductRouter.get("/:id", getProduct);
// Create product (Admin only)
ProductRouter.post(
	"/",
	upload.array("images", 5),
	protect,
	authorize("admin"),
	createProduct,
);
// Update product (Admin only)
ProductRouter.put(
	"/:id",
	upload.array("images", 5),
	protect,
	authorize("admin"),
	updateProduct,
);
// Delete product (Admin only)
ProductRouter.delete("/:id", protect, authorize("admin"), deleteProduct);

// Get product reviews
ProductRouter.get("/:productId/reviews", getProductReviews);
// Get product reviews by user
ProductRouter.get("/:productId/reviews/mine", protect, getMyProductReview);
// Create product review
ProductRouter.post("/:productId/reviews", protect, createProductReview);
// Update product review
ProductRouter.patch(
	"/:productId/reviews/:reviewId",
	protect,
	updateProductReview,
);
// Delete product review
ProductRouter.delete(
	"/:productId/reviews/:reviewId",
	protect,
	deleteProductReview,
);

export default ProductRouter;
