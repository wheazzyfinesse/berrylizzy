import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { SafeAreaView } from "react-native-safe-area-context";
import { FAQ_DATA } from "@/constants";
import AuthInput from "@/components/auth/AuthInput";
import Header from "@/components/Header";

const FAQS = () => {
	const [expanded, setExpanded] = useState<string | null>(null);
	const [search, setSearch] = useState("");

	const filteredData = FAQ_DATA.map((section) => ({
		...section,
		items: section.items.filter(
			(item) =>
				item.q.toLowerCase().includes(search.toLowerCase()) ||
				item.a.toLowerCase().includes(search.toLowerCase()),
		),
	})).filter((section) => section.items.length > 0);

	return (
		<SafeAreaView className="flex-1" edges={["top"]}>
			<ScrollView
				className="flex-1 bg-surface"
				showsVerticalScrollIndicator={false}
				contentContainerStyle={{ paddingBottom: 40 }}
			>
				<Header showBack title="FAQ: Frequently Asked Questions" />
				<View className="px-5 pt-6 pb-5">
					<Text className="text-secondary mt-2 leading-6">
						Find answers to common questions about shopping with Berrylizzy.
					</Text>
				</View>

				<View className="mx-5 mb-6 flex-row items-center bg-white rounded-xl px-4">
					{/* Replace with your project's styled Input if available */}
					<View className="flex-1 py-3">
						<AuthInput
							label="Search your questions"
							placeholder="Search your questions"
							value={search}
							onChangeText={setSearch}
							autoCapitalize="none"
						/>
					</View>
				</View>

				{filteredData.length === 0 && (
					<View className="px-5 py-10 items-center">
						<Ionicons name="search-outline" size={35} color="#999999" />
						<Text className="text-primary font-semibold mt-3">
							No questions found
						</Text>
						<Text className="text-secondary text-sm mt-1">
							Try another search term.
						</Text>
					</View>
				)}

				{filteredData.map((section) => (
					<View key={section.title} className="mb-5">
						<View className="flex-row items-center px-5 mb-3">
							<Ionicons name={section.icon as any} size={21} color="#ff4c3b" />
							<Text className="font-bold text-base text-primary ml-2">
								{section.title}
							</Text>
						</View>

						<View className="bg-white mx-5 rounded-xl overflow-hidden">
							{section.items.map((item, index) => {
								const id = `${section.title}-${item.q}`;
								const isOpen = expanded === id;

								return (
									<View key={id}>
										<TouchableOpacity
											className="flex-row items-center justify-between p-4"
											activeOpacity={0.7}
											onPress={() => setExpanded(isOpen ? null : id)}
										>
											<Text className="text-primary font-medium flex-1 mr-3">
												{item.q}
											</Text>
											<Ionicons
												name={isOpen ? "chevron-up" : "chevron-down"}
												size={18}
												color="#666666"
											/>
										</TouchableOpacity>

										{isOpen && (
											<View className="px-4 pb-4">
												<Text className="text-secondary text-sm leading-6">
													{item.a}
												</Text>
											</View>
										)}

										{index !== section.items.length - 1 && (
											<View className="h-px bg-gray-100 mx-4" />
										)}
									</View>
								);
							})}
						</View>
					</View>
				))}

				<View className="mx-5 mt-2 p-5 bg-white rounded-xl">
					<Text className="font-bold text-primary text-lg">
						Can't find your answer?
					</Text>
					<Text className="text-secondary text-sm mt-2 leading-5">
						Our customer support team is here to help you.
					</Text>
					{/* Add navigation to your Contact Us screen */}
				</View>
			</ScrollView>
		</SafeAreaView>
	);
};

export default FAQS;
