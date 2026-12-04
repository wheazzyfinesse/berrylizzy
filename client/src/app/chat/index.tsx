import { useEffect, useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { useGetOrCreateChatConversationMutation } from "@/redux/features/apis/chatApi";
import Header from "@/components/Header";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUser } from "@clerk/expo";

const Index = () => {
	const { user } = useUser();
	const router = useRouter();
	const [conversationId, setConversationId] = useState<string | null>(null);
	const [getOrCreateChatConversation, { isLoading, isError }] =
		useGetOrCreateChatConversationMutation();
	const isAdmin = user?.publicMetadata?.role === "admin";

	useEffect(() => {
		let active = true;

		getOrCreateChatConversation()
			.unwrap()
			.then((conversation) => {
				if (active && conversation?._id) setConversationId(conversation._id);
			})
			.catch((error) => {
				console.error("Could not prepare conversation:", error);
			});

		return () => {
			active = false;
		};
	}, [getOrCreateChatConversation]);

	const startChat = () => {
		if (!conversationId) return;
		if (isAdmin) {
			router.replace("/admin/chat");
		}
		router.replace({
			pathname: "/chat/[conversationId]",
			params: { conversationId },
		});
	};
	if (!user) {
		router.replace("/sign-in");
	}

	if (isAdmin) {
		router.replace("/admin/chat");
	}
	return (
		<SafeAreaView className="flex-1">
			<Header showBack title="Contact Customer support" />
			<View className=" items-center justify-center flex-1 bg-slate-50 px-6">
				<View className="w-full max-w-sm items-center rounded-3xl bg-white p-8 shadow-sm">
					<Text className="mb-3 text-2xl font-bold text-slate-900">
						Ready when you are
					</Text>
					<Text className="mb-8 text-center text-base leading-6 text-slate-600">
						Start a conversation whenever you&apos;re ready. customer support
						will attend to you as soon as possible
					</Text>

					{isLoading ? (
						<View className="flex-row items-center gap-3 py-3">
							<ActivityIndicator />
							<Text className="text-slate-600">Getting things ready…</Text>
						</View>
					) : isError || !conversationId ? (
						<Text className="text-center text-red-600">
							Couldn&apos;t prepare the chat. Please try again.
						</Text>
					) : (
						<TouchableOpacity
							accessibilityRole="button"
							onPress={startChat}
							className="w-full items-center rounded-xl bg-primary px-6 py-4"
						>
							<Text className="font-semibold text-white">Start chat</Text>
						</TouchableOpacity>
					)}
				</View>
			</View>
		</SafeAreaView>
	);
};

export default Index;
