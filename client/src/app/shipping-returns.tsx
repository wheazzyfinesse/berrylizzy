import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { SECTIONS } from "@/constants";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "@/components/Header";

const ShippingReturns = () => {
	const [expanded, setExpanded] = useState<string | null>(null);

	return (
		<SafeAreaView className="flex-1" edges={["top"]}>
			<ScrollView
				className="flex-1 bg-surface"
				showsVerticalScrollIndicator={false}
				contentContainerStyle={{ paddingBottom: 40 }}
			>
				<Header showBack title="Shipping and Returns" />
				<View className="px-5 pt-6 pb-5">
					<Text className="text-secondary mt-2 leading-6">
						Everything you need to know about ordering, delivery, returns and
						refunds at Berrylizzy.
					</Text>
				</View>

				<View className="mx-5 bg-white rounded-xl p-4 mb-6">
					<View className="flex-row items-center mb-2">
						<Ionicons
							name="information-circle-outline"
							size={22}
							color="#ff4c3b"
						/>
						<Text className="font-bold text-primary ml-2">
							Need help with an order?
						</Text>
					</View>
					<Text className="text-secondary text-sm leading-5">
						For questions about an existing order, have your order number ready
						when contacting our customer support team.
					</Text>
				</View>

				{SECTIONS.map((section) => (
					<View key={section.title} className="mb-5">
						<View className="flex-row items-center px-5 mb-3">
							<Ionicons name={section.icon as any} size={21} color="#ff4c3b" />
							<Text className="font-bold text-base text-primary ml-2">
								{section.title}
							</Text>
						</View>

						<View className="bg-white mx-5 rounded-xl overflow-hidden">
							{section.items.map((item, index) => {
								const id = `${section.title}-${index}`;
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
						Still have questions?
					</Text>
					<Text className="text-secondary text-sm mt-2 leading-5">
						Our customer support team is available to help with order enquiries,
						delivery problems and returns.
					</Text>
					{/* Connect this to your support/contact route */}
				</View>
			</ScrollView>
		</SafeAreaView>
	);
};

export default ShippingReturns;
