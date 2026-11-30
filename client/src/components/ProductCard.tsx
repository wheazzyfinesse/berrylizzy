import { COLORS } from "@/constants";
import { ProductCardProps } from "@/constants/types";
import {
	isInWishlist,
	toggleWishlist,
} from "@/redux/features/slices/wishlistSlice";
import { useAppDispatch, useAppSelector } from "@/redux/lib/hooks";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Link } from "expo-router";
import { View, Text, TouchableOpacity, Image } from "react-native";
const ProductCard = ({ product }: ProductCardProps) => {
	const dispatch = useAppDispatch();
	const isLiked = useAppSelector(isInWishlist(product._id));

	return (
		<Link key={product._id} href={`/products/${product._id}`} asChild>
			<TouchableOpacity className="w-[48%] mb-4 bg-white rounded-lg overflow-hidden">
				<View className="relative h-56  w-full bg-gray-100">
					<Image
						source={{ uri: product.images?.[0] ?? "" }}
						className="w-full h-full"
						resizeMode="cover"
					/>

					{/* Wishlist Icon */}
					<TouchableOpacity
						onPress={(e) => {
							e.stopPropagation();
							dispatch(toggleWishlist(product));
						}}
						className="absolute top-2 right-2 z-10 p-2 bg-white rounded-full"
					>
						<Ionicons
							name={isLiked ? "heart" : "heart-outline"}
							size={20}
							color={isLiked ? COLORS.accent : COLORS.primary}
						/>
					</TouchableOpacity>
					{/* is Featured */}
					{product.isFeatured && (
						<View className="absolute top-2 left-2 bg-black px-2 py-1 rounded">
							<Text className="text-white text-xs font-bold uppercase">
								Featured
							</Text>
						</View>
					)}
				</View>

				{/* Product Info */}
				<View className="p-3">
					{/* Product Rating */}
					<View className="flex-row items-center mb-1">
						<Ionicons
							name="star"
							size={14}
							color={product.ratings.count > 0 ? COLORS.star : COLORS.secondary}
						/>
						<Text className="text-secondary text-xs ml-1">
							{product.ratings.average}
						</Text>
					</View>
					<Text
						numberOfLines={1}
						className="text-primary font-medium text-sm mb-1"
					>
						{product.name}
					</Text>
					<Text className="text-primary font-bold text-base">
						${product.price.toFixed(2)}
					</Text>
				</View>
			</TouchableOpacity>
		</Link>
	);
};
export default ProductCard;
