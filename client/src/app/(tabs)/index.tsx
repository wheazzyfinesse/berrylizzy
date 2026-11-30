import CategoryItem from "@/components/CategoryItem";
import Error from "@/components/Error";
import Header from "@/components/Header";
import Loading from "@/components/Loading";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES } from "@/constants";
import { BANNERS } from "@/constants/dummyData";
import { EmailPreferences } from "@/constants/types";
import { useGetProductsQuery } from "@/redux/features/apis/productApi";
import { useUser } from "@clerk/expo";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
	Dimensions,
	Image,
	ScrollView,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const Home = () => {
	const router = useRouter();
	const { user, isLoaded } = useUser();

	const [activeBannerIndex, setActiveBannerIndex] = useState(0);
	const categories = [{ id: "all", name: "All", icon: "grid" }, ...CATEGORIES];
	const [marketingEmails, setMarketingEmails] = useState(false);
	const { data, isLoading, error, refetch } = useGetProductsQuery();
	const products = data?.products;

	useFocusEffect(
		useCallback(() => {
			if (!isLoaded || !user) return;
			const preferences = user?.unsafeMetadata?.emailPreferences as
				EmailPreferences | undefined;

			setMarketingEmails(preferences?.marketing ?? false);
		}, [user?.unsafeMetadata, isLoaded, user]),
	);

	return (
		<SafeAreaView className="flex-1" edges={["top"]}>
			<Header title="Berrylizzy Kidswear" showMenu showCart showLogo />
			<ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
				{/* Banner Slider */}
				<View className="mb-6">
					<ScrollView
						horizontal
						pagingEnabled
						showsVerticalScrollIndicator={false}
						className="w-full h-48 rounded-xl"
						scrollEventThrottle={16}
						onScroll={(e) => {
							const slide = Math.ceil(
								e.nativeEvent.contentOffset.x /
									e.nativeEvent.layoutMeasurement.width,
							);
							if (slide !== activeBannerIndex) {
								setActiveBannerIndex(slide);
							}
						}}
					>
						{BANNERS.map((banner, index) => (
							<View
								key={index}
								className="relative w-full h-48 bg-gray-200 overflow-hidden"
								style={{ width: width - 32 }}
							>
								<Image
									source={{ uri: banner.image }}
									className="w-full h-full"
									resizeMode="cover"
								/>
								<View className="absolute inset-0 bg-black/40" />
								<View className="absolute bottom-4 left-4 z-10">
									<Text className="text-white text-2xl font-bold">
										{banner.title}
									</Text>
									<Text className="text-white text-sm font-medium">
										{banner.subtitle}
									</Text>
									<TouchableOpacity className="mt-2 bg-white px-4 py-2 rounded-full self-start">
										<Text className="text-primary font-bold text-xs">
											Get Now
										</Text>
									</TouchableOpacity>
								</View>
							</View>
						))}
					</ScrollView>
					{/* Pagination dots */}
					<View className="flex-row justify-center mt-3 gap-2">
						{BANNERS.map((_, index) => (
							<View
								key={index}
								className={`h-2 rounded-full ${index === activeBannerIndex ? "w-6 bg-primary" : "w-2 bg-gray-300"}`}
							></View>
						))}
					</View>
				</View>

				{/* Categories */}
				<View className="mb-4">
					<View className="flex-row justify-between items-center mb-4">
						<Text className="text-xl font-bold text-primary">Categories</Text>
					</View>
					<ScrollView
						horizontal
						showsHorizontalScrollIndicator={false}
						showsVerticalScrollIndicator={false}
					>
						{categories.map((category: any) => (
							<CategoryItem
								key={category.id}
								item={category}
								isSelected={false}
								onPress={() =>
									router.push({
										pathname: "/shop",
										params: {
											category: category.id === "all" ? null : category.name,
										},
									})
								}
							/>
						))}
					</ScrollView>
				</View>

				{/* Popular Products */}
				<View className="mb-8">
					<View className="flex-row justify-between items-center mb-4">
						<Text className=" text-xl font-bold text-primary">
							Popular Products
						</Text>
						<TouchableOpacity onPress={() => router.push("/shop")}>
							<Text className=" text-sm text-secondary">See All</Text>
						</TouchableOpacity>
					</View>
					{isLoading ? (
						<Loading />
					) : error && products?.length === 0 ? (
						<View>
							<Error onRetry={refetch} />
						</View>
					) : (
						<View className="flex-row flex-wrap justify-between">
							{products?.slice(0, 4).map((product) => (
								<ProductCard key={product._id} product={product} />
							))}
						</View>
					)}
				</View>

				{/* Newsletter CTA */}
				{marketingEmails ? (
					<View className="bg-gray-100 p-6 rounded-2xl mb-20 items-center">
						<Text className="text-2xl font-bold text-primary mb-2 text-center">
							Thank you for joining the Berrylizzy Family Newsletter
						</Text>
						<Text className="text-secondary text-center mb-4">
							You will be notified of amazing discounts, offers, sales and when
							coupons are available,
						</Text>
						<Text className="text-secondary text-center mb-4">
							Keep shopping with us for your beautiful wears{" "}
						</Text>
					</View>
				) : (
					<View className="bg-gray-100 p-6 rounded-2xl mb-20 items-center">
						<Text className="text-2xl font-bold text-primary mb-2 text-center">
							Join the Berrylizzy Family
						</Text>
						<Text className="text-secondary text-center mb-4">
							Subscribe to our newsletter and get 10% off your first purchase.
						</Text>
						<TouchableOpacity
							onPress={() => router.push("/settings")}
							className="bg-primary items-center w-4/5 rounded-full py-3"
						>
							<Text className="text-white font-medium text-base">
								Subscribe Now
							</Text>
						</TouchableOpacity>
					</View>
				)}
			</ScrollView>
		</SafeAreaView>
	);
};
export default Home;
