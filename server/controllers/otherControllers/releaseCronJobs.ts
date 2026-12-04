import type { Request, Response } from "express";
import releaseExpiredOrderReservations from "../orderControllers/releaseExpiredOrderReservations.js";

const releaseCronJobs = async (req: Request, res: Response) => {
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
};

export default releaseCronJobs;
