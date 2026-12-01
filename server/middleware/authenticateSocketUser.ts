import { verifyToken } from "@clerk/backend";
import { Socket } from "socket.io";
import User from "../models/Users.js";

const authenticateSocketUser = async (socket: Socket) => {
	const token = socket.handshake.auth.token;

	if (typeof token !== "string" || !token) {
		throw new Error("Authentication token missing");
	}

	const verifiedToken = await verifyToken(token, {
		secretKey: process.env.CLERK_SECRET_KEY,
	});

	const clerkId = verifiedToken.sub;
	if (!clerkId) {
		throw new Error("Invalid authentication token");
	}

	const user = await User.findOne({ clerkId });

	if (!user) {
		throw new Error("User account not found");
	}

	socket.data.userId = user.clerkId;
	socket.data.role = user.role;
};

export default authenticateSocketUser;
