import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
	ScrollView,
	Text,
	TouchableOpacity,
	View,
	RefreshControl,
	Alert,
	FlatList,
	ActivityIndicator,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import Loading from "@/components/Loading";
import { useGetProductsQuery } from "@/redux/features/apis/productApi";
import { Product } from "@/constants/types";
import AdminProductCard from "@/components/AdminProductCard";
import Error from "@/components/Error";
import { getClerkInstance } from "@clerk/expo";

export default function AdminProducts() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [products, setProducts] = useState<Product[]>([]);
	const [hasMore, setHasMore] = useState(true);

	const { data, isLoading, isFetching, isError, refetch } = useGetProductsQuery(
		{
			page,
		},
	);

	const productData = data?.products;

	useEffect(() => {
		if (!data) return;

		// Ignore responses for a different page
		if (data.pagination.page !== page) return;

		if (page === 1) {
			setProducts(productData ?? []);
		} else {
			setProducts((previous) => {
				const existingIds = new Set(previous.map((product) => product._id));

				return [
					...previous,
					...(productData ?? []).filter(
						(product) => !existingIds.has(product._id),
					),
				];
			});
		}

		setHasMore(data.pagination.hasNextPage);
	}, [data, page, productData]);

	const loadMore = () => {
		if (!isFetching && hasMore) {
			setPage((previous) => previous + 1);
		}
	};

	if (isError && products.length === 0) {
		return <Error onRetry={refetch} />;
	}
	if (isLoading) {
		return <Loading />;
	}

	return (
		<View className="flex-1 bg-surface">
			<View className="p-4 bg-white border border-gray-100 flex-row justify-between items-center">
				<Text className="text-lg font-semibold text-primary">
					Total Products ({data?.pagination.total})
				</Text>
				<TouchableOpacity
					onPress={() => router.push("/admin/products/add")}
					className="bg-gray-800 px-4 py-2 rounded-full flex-row items-center"
				>
					<Ionicons name="add" size={20} color="white" />
					<Text className="text-white font-medium ml-1">Add Product</Text>
				</TouchableOpacity>
			</View>

			<FlatList
				data={products}
				keyExtractor={(item) => item._id}
				onRefresh={refetch}
				refreshing={isFetching}
				contentContainerStyle={{
					padding: 16,
					paddingBottom: 100,
				}}
				renderItem={({ item }) => <AdminProductCard product={item} />}
				onEndReached={loadMore}
				onEndReachedThreshold={0.5}
				ListFooterComponent={isFetching ? <ActivityIndicator /> : undefined}
				ListEmptyComponent={
					<Text className="text-center mt-10 text-secondary">
						No products found.
					</Text>
				}

				showsVerticalScrollIndicator={false}
			/>
		</View>
	);
}
