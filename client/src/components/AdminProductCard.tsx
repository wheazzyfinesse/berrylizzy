import { ID, ProductCardProps } from "@/constants/types";
import { useDeleteProductMutation } from "@/redux/features/apis/productApi";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { View, Text, Alert, Image, TouchableOpacity } from "react-native";
import Toast from "react-native-toast-message";

const AdminProductCard = ({ product }: ProductCardProps) => {
	const router = useRouter();
	const [deleteProduct] = useDeleteProductMutation();
	const handleDelete = (id: ID) => {
		Alert.alert("Delete product?", "This product will be removed.", [
			{ text: "Cancel", style: "cancel" },
			{
				text: "Delete",
				style: "destructive",
				onPress: async () => {
					try {
						await deleteProduct(id).unwrap();
						Toast.show({
							type: "success",
							text1: "success",
							text2: "Product deleted successfully!",
						});
					} catch (error: any) {
						Toast.show({
							type: "error",
							text1: "Could not delete product",
							text2: error?.data?.message ?? "Please try again.",
						});
					}
				},
			},
		]);
	};
	return (
		<View
			key={product._id}
			className="bg-white p-3 rounded-lg border border-gray-100 mb-3 flex-row items-center"
		>
			<Image
				source={{
					uri:
						product.images && product.images.length > 0
							? product.images[0]
							: "https://via.placeholder.com/150",
				}}
				className="w-16 h-16 rounded-lg bg-gray-100 mr-3"
				resizeMode="cover"
			/>

			<View className="flex-1">
				<Text className="font-bold text-primary text-base" numberOfLines={1}>
					{product.name}
				</Text>
				<Text className="text-secondary text-xs mb-1" numberOfLines={1}>
					Category:
					{typeof product.category === "string"
						? product.category
						: product.category?.name || "Others"}
				</Text>
				<Text className="text-secondary text-xs mb-1" numberOfLines={1}>
					Stock : {product.stock}
				</Text>
				<Text className="text-secondary text-xs mb-1" numberOfLines={1}>
					Sizes : {product.sizes}
				</Text>
				<Text className="text-primary font-bold">
					${product.price.toFixed(2)}
				</Text>
			</View>

			<View className="flex-row items-center">
				<TouchableOpacity
					onPress={() => router.push(`/admin/products/${product._id}`)}
					className="p-2 bg-slate-50 rounded-full mr-2"
				>
					<Ionicons name="create-outline" size={18} color="#333333" />
				</TouchableOpacity>
				<TouchableOpacity
					onPress={() => handleDelete(product._id)}
					className="p-2 bg-gray-50 rounded-full"
				>
					<Ionicons name="trash-outline" size={18} color="#333333" />
				</TouchableOpacity>
			</View>
		</View>
	);
};
export default AdminProductCard;
