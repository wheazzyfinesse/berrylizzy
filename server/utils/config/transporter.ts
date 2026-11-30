import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
	host: process.env.SMTP_HOST,
	port: Number(process.env.SMTP_PORT || 587),
	secure: process.env.SMTP_SECURE === "true",
	auth: {
		user: process.env.SMTP_USER,
		pass: process.env.SMTP_PASSWORD,
	},
});

export default transporter;

// 2. Notify administrator by email
try {
	await transporter.sendMail({
		from: process.env.SMTP_FROM,
		to: process.env.ADMIN_EMAIL,
		replyTo: cleanEmail,
		subject: `Berrylizzy Contact: ${cleanSubject}`,
		text: `
						New customer enquiry

						Name: ${cleanName}
						Email: ${cleanEmail}
						Subject: ${cleanSubject}

						Message:
						${cleanMessage}
				`,
	});

	contact.adminEmailSent = true;

	await contact.save();
} catch (emailError) {
	console.error("Admin notification failed:", emailError);

	contact.adminEmailSent = false;
	contact.adminEmailError = "Email notification failed";

	await contact.save();
}
