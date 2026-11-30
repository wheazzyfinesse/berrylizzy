import Header from "@/components/Header";
import Loading from "@/components/Loading";
import { COLORS } from "@/constants";
import { MyReview, Review } from "@/constants/types";
import { useGetMyReviewsQuery } from "@/redux/features/apis/productApi";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import {
	FlatList,
	Image,
	RefreshControl,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Reviews = () => {
	const router = useRouter();
	const {
		data: reviews = [],
		isLoading,
		isFetching,
		isError,
		refetch,
	} = useGetMyReviewsQuery();

	if (isLoading) {
		return <Loading />;
	}

	return (
		<SafeAreaView className="flex-1 bg-surface" edges={["top"]}>
			<Header showBack title="My Reviews" />

			{isError ? (
				<TouchableOpacity
					className="flex-1 items-center justify-center"
					onPress={() => void refetch()}
				>
					<Text className="text-red-600">
						Couldn’t load your reviews. Tap to retry.
					</Text>
				</TouchableOpacity>
			) : (
				<FlatList
					data={reviews}
					keyExtractor={(review) => review._id}
					contentContainerStyle={{ padding: 16, flexGrow: 1 }}
					refreshControl={
						<RefreshControl
							refreshing={isFetching}
							onRefresh={() => void refetch()}
						/>
					}
					ListEmptyComponent={
						<View className="flex-1 items-center justify-center">
							<Text className="text-secondary">
								You haven’t reviewed any products yet.
							</Text>
						</View>
					}
					renderItem={({ item: review }) => (
						<TouchableOpacity
							disabled={!review.product}
							onPress={() => {
								if (review.product) {
									router.push(`/product/${review.product._id}` as any);
								}
							}}
							className="mb-4 flex-row rounded-xl border border-gray-100 bg-white p-4"
						>
							{review.product?.images?.[0] ? (
								<Image
									source={{ uri: review.product.images[0] }}
									className="mr-4 h-20 w-20 rounded-lg"
									resizeMode="cover"
								/>
							) : (
								<View className="mr-4 h-20 w-20 items-center justify-center rounded-lg bg-gray-100">
									<Ionicons
										name="image-outline"
										size={24}
										color={COLORS.secondary}
									/>
								</View>
							)}

							<View className="flex-1">
								<Text className="font-bold text-primary">
									{review.product?.name ?? "Product no longer available"}
								</Text>

								<View className="mt-1 flex-row">
									<Text className="text-amber-500">
										{"★".repeat(review.rating)}
									</Text>
									<Text className="text-gray-300">
										{"★".repeat(5 - review.rating)}
									</Text>
								</View>

								<Text className="mt-2 text-primary">{review.comment}</Text>

								<Text className="mt-2 text-xs text-secondary">
									{new Date(review.updatedAt).toLocaleDateString()}
								</Text>
							</View>
						</TouchableOpacity>
					)}
				/>
			)}
		</SafeAreaView>
	);
};

export default Reviews;
