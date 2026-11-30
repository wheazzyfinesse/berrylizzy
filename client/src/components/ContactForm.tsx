import { useSendContactMessageMutation } from "@/redux/features/apis/contactMessageApi";
import { useState } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	ActivityIndicator,
	Alert,
} from "react-native";
import Toast from "react-native-toast-message";

const ContactForm = () => {
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [subject, setSubject] = useState("");
	const [message, setMessage] = useState("");

	const [sendContactMessage, { isLoading }] = useSendContactMessageMutation();

	const handleSubmit = async () => {
		if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
			Alert.alert("Missing information", "Please complete all fields.");
			return;
		}

		try {
			const result = await sendContactMessage({
				name: name.trim(),
				email: email.trim(),
				subject: subject.trim(),
				message: message.trim(),
			}).unwrap();

			Toast.show({ type: "success", text1: "Success", text2: result });

			setName("");
			setEmail("");
			setSubject("");
			setMessage("");
		} catch (error: any) {
			Toast.show({
				type: "error",
				text1: "Failed to send",
				text2: error?.data || "Something went wrong. Please try again.",
			});
		}
	};

	return (
		<View className="p-4">
			{[
				{
					label: "Full Name",
					value: name,
					setValue: setName,
					placeholder: "Your name",
				},
				{
					label: "Email Address",
					value: email,
					setValue: setEmail,
					placeholder: "you@example.com",
				},
				{
					label: "Subject",
					value: subject,
					setValue: setSubject,
					placeholder: "Subject",
				},
			].map((field) => (
				<View key={field.label} className="mb-4">
					<Text className="text-primary font-medium mb-2">{field.label}</Text>

					<TextInput
						value={field.value}
						onChangeText={field.setValue}
						placeholder={field.placeholder}
						autoCapitalize={
							field.label === "Email Address" ? "none" : "sentences"
						}
						keyboardType={
							field.label === "Email Address" ? "email-address" : "default"
						}
						className="bg-white border border-gray-200 rounded-xl px-4 h-12 text-primary"
					/>
				</View>
			))}

			<View className="mb-5">
				<Text className="text-primary font-medium mb-2">Message</Text>

				<TextInput
					value={message}
					onChangeText={setMessage}
					placeholder="Write your message..."
					multiline
					textAlignVertical="top"
					className="bg-white border border-gray-200 rounded-xl px-4 py-3 h-32 text-primary"
				/>
			</View>

			<TouchableOpacity
				onPress={handleSubmit}
				disabled={isLoading}
				className="bg-accent h-12 rounded-xl items-center justify-center"
			>
				{isLoading ? (
					<ActivityIndicator color="#ffffff" />
				) : (
					<Text className="text-white font-bold">Send Message</Text>
				)}
			</TouchableOpacity>
		</View>
	);
};

export default ContactForm;
