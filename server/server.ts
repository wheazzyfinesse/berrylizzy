import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";

import { connectToMongoDB } from "./utils/config/mongodb.js";
import { clerkMiddleware } from "@clerk/express";
import makeAdmin from "./scripts/makeAdmin.js";
import ProductRouter from "./routes/productRoutes.js";
import OrderRouter from "./routes/orderRoutes.js";
import AddressRouter from "./routes/addressRoutes.js";
import { seedProducts } from "./scripts/seedProducts.js";
import ContactRouter from "./routes/contactRoutes.js";
import otherRouter from "./routes/otherRoutes.js";
import { Server } from "socket.io";
import chatRouter from "./routes/chatRoutes.js";
import authenticateSocketUser from "./middleware/authenticateSocketUser.js";
import { registerChatHandlers } from "./controllers/socketController.ts/registerChatHandlers.js";
import { generateAIResponse } from "./controllers/openaiController/generateAIResponse.js";

const app = express();
const PORT = process.env.PORT || 5000;
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
	path: "/socket.io",
	cors: {
		origin: process.env.CLIENT_URL,
		methods: ["GET", "POST", "PATCH"],
	},
});
// Connect to Database
await connectToMongoDB();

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
// Socket chat and message routes
app.use("/api/chat/", chatRouter);
// Other routes
app.use("/api", otherRouter);

await makeAdmin();
await seedProducts();

// Socket middleware to authenticate every socket.IO connection
io.use(async (socket, next) => {
	try {
		await authenticateSocketUser(socket);
		next();
	} catch (error) {
		console.error("Socket authentication failed:", error);
		next(new Error("Unauthorized"));
	}
});

io.on("connection", (socket) => {
	console.log("Authenticated socket connected:", socket.id);

	registerChatHandlers(io, socket);

	socket.on("disconnect", (reason) => {
		console.log("Socket disconnected:", reason);
	});
});
// Start server
httpServer.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});

export { io };
