import { useEffect, useState } from "react";
import {
	FlatList,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";

import { useGetProductsQuery } from "@/redux/features/apis/productApi";
import Loading from "@/components/Loading";
import Error from "@/components/Error";
import { CategoryType, Product, SortOption } from "@/constants/types";
import ProductCard from "@/components/ProductCard";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "@/components/Header";
import Ionicons from "@react-native-vector-icons/ionicons";
import { COLORS } from "@/constants";
import { useLocalSearchParams } from "expo-router";
import FilterModal from "@/components/FilterModal";
import useDebounce from "@/redux/lib/useDebounce";

const Shop = () => {
	const { category } = useLocalSearchParams<{
		category: CategoryType;
	}>();

	const [page, setPage] = useState(1);
	const [products, setProducts] = useState<Product[]>([]);
	const [hasMore, setHasMore] = useState(true);
	const [search, setSearch] = useState("");
	const debouncedSearch = useDebounce(search, 400);
	const [filterVisible, setFilterVisible] = useState(false);

	const [selectedCategory, setSelectedCategory] = useState<
		CategoryType | undefined
	>(category);

	const [sort, setSort] = useState<SortOption>("latest");

	const { currentData, isLoading, isFetching, isError, refetch } =
		useGetProductsQuery({
			page,
			limit: 10,
			category: selectedCategory,
			search: debouncedSearch,
			sort,
		});

	const productData = currentData?.products;

	useEffect(() => {
		if (!currentData) return;

		// Ignore responses for a different page
		if (currentData.pagination.page !== page) return;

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

		setHasMore(currentData.pagination.hasNextPage);
	}, [currentData, page, productData]);

	// Reset pagination whenever filters change
	useEffect(() => {
		setPage(1);
		setProducts([]);
		setHasMore(true);
	}, [selectedCategory, search, sort]);

	const loadMore = () => {
		if (!isFetching && hasMore) {
			setPage((previous) => previous + 1);
		}
	};

	if (isError && products.length === 0) {
		return <Error onRetry={refetch} />;
	}

	return (
		<SafeAreaView>
			{/* Header */}
			<Header title="Shop" showBack showCart />
			<View className=" flex-row gap-2 mx-4 my-2">
				{/* SearchBar */}
				<View className="flex-1 flex-row items-center bg-white rounded-xl border border-gray-100">
					<Ionicons
						style={{ marginLeft: 8 }}
						name="search"
						size={20}
						color={COLORS.secondary}
					/>
					<TextInput
						className="flex-1 text-primary ml-2  py-3"
						placeholder="Search products..."
						returnKeyType="search"
						onChangeText={setSearch}
					/>
				</View>

				{/* Filter Icon */}
				<TouchableOpacity
					onPress={() => setFilterVisible(true)}
					className="bg-gray-800 w-12 h-12 items-center justify-center rounded-xl"
				>
					<Ionicons name="options-outline" size={24} color="white" />
				</TouchableOpacity>

				<FilterModal
					visible={filterVisible}
					selectedCategory={selectedCategory}
					selectedSort={sort}
					onClose={() => setFilterVisible(false)}
					onApply={(filters) => {
						setSelectedCategory(filters.category);
						setSort(filters.sort);
						setPage(1);
					}}
				/>
			</View>

			{isLoading ? (
				<Loading />
			) : (
				<FlatList
					data={products}
					keyExtractor={(item) => item._id}
					numColumns={2}
					columnWrapperStyle={{
						justifyContent: "space-between",
					}}
					contentContainerStyle={{
						padding: 16,
						paddingBottom: 100,
					}}
					renderItem={({ item }) => <ProductCard product={item} />}
					onEndReached={loadMore}
					onEndReachedThreshold={0.5}
					ListFooterComponent={isFetching ? <Loading /> : undefined}
					ListEmptyComponent={
						<Text className="text-center mt-10 text-secondary">
							No products found.
						</Text>
					}

					showsVerticalScrollIndicator={false}
				/>
			)}
		</SafeAreaView>
	);
};

export default Shop;
