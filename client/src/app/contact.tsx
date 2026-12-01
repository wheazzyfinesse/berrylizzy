import { useState } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	ScrollView,
	Linking,
	KeyboardAvoidingView,
	Platform,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "@/components/Header";
import ContactForm from "@/components/ContactForm";
import Toast from "react-native-toast-message";
import { useRouter } from "expo-router";

// Use your WhatsApp Business number with country code.
// Example Spain: 346XXXXXXXX
const WHATSAPP_NUMBER = "YOUR_WHATSAPP_BUSINESS_NUMBER";

const Contact = () => {
	const router = useRouter();

	const openWhatsApp = async () => {
		const text = encodeURIComponent(
			"Hello Berrylizzy, I need assistance with an enquiry.",
		);

		const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;

		try {
			await Linking.openURL(url);
		} catch {
			Toast.show({
				type: "error",
				text1: "Failed to open WhatsApp",
				text2: "Please try again.",
			});
		}
	};

	return (
		<KeyboardAvoidingView
			style={{ flex: 1 }}
			behavior={Platform.OS === "ios" ? "padding" : undefined}
		>
			<SafeAreaView className="flex-1" edges={["top"]}>
				<ScrollView
					className="flex-1 bg-surface"
					showsVerticalScrollIndicator={false}
					contentContainerStyle={{ paddingBottom: 40 }}
					keyboardShouldPersistTaps="handled"
				>
					<Header showBack title="Contact us" />
					<View className="px-5 pt-6 pb-5">
						<Text className="text-2xl font-bold text-primary">Contact Us</Text>
						<Text className="text-secondary mt-2 leading-6">
							Have a question about an order, product or anything else? We would
							be happy to hear from you.
						</Text>
					</View>

					{/* Contact options */}
					<View className="mx-5 mb-6">
						<TouchableOpacity
							onPress={openWhatsApp}
							className="bg-white rounded-xl p-4 flex-row items-center mb-3"
						>
							<View className="w-11 h-11 rounded-full bg-gray-100 items-center justify-center">
								<Ionicons name="logo-whatsapp" size={24} color="#25D366" />
							</View>

							<View className="flex-1 ml-3">
								<Text className="font-bold text-primary">Chat on WhatsApp</Text>
								<Text className="text-secondary text-sm mt-1">
									Contact us directly
								</Text>
							</View>

							<Ionicons name="chevron-forward" size={20} color="#666666" />
						</TouchableOpacity>

						<TouchableOpacity
							onPress={() => router.push("/chat")}
							className="bg-white rounded-xl p-4 flex-row items-center"
						>
							<View className="w-11 h-11 rounded-full bg-gray-100 items-center justify-center">
								<Ionicons
									name="chatbubbles-outline"
									size={24}
									color="#ff4c3b"
								/>
							</View>

							<View className="flex-1 ml-3">
								<Text className="font-bold text-primary">Live Chat</Text>
								<Text className="text-secondary text-sm mt-1">
									Chat with our support team
								</Text>
							</View>

							<Ionicons name="chevron-forward" size={20} color="#666666" />
						</TouchableOpacity>
					</View>

					{/* Contact form */}

					<ContactForm />
				</ScrollView>
			</SafeAreaView>
		</KeyboardAvoidingView>
	);
};

export default Contact;
