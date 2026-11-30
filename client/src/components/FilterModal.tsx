import { useEffect, useState } from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { CategoryType, SortOption } from "@/constants/types";

type FilterModalProps = {
	visible: boolean;
	selectedCategory: CategoryType | undefined;
	selectedSort: SortOption;
	onClose: () => void;
	onApply: (filters: {
		category: CategoryType | undefined;
		sort: SortOption;
	}) => void;
};

const categories: CategoryType[] = [
	"Men",
	"Women",
	"Kids",
	"Shoes",
	"Bags",
	"Other",
];

export const sortOptions: {
	label: string;
	value: SortOption;
	sort: Record<string, 1 | -1>;
}[] = [
	{
		label: "Latest first",
		value: "latest",
		sort: { createdAt: -1 },
	},
	{
		label: "Oldest first",
		value: "oldest",
		sort: { createdAt: 1 },
	},
	{
		label: "Price: low to high",
		value: "priceAsc",
		sort: { price: 1 },
	},
	{
		label: "Price: high to low",
		value: "priceDesc",
		sort: { price: -1 },
	},
	{
		label: "Name: A to Z",
		value: "nameAsc",
		sort: { name: 1 },
	},
	{
		label: "Name: Z to A",
		value: "nameDesc",
		sort: { name: -1 },
	},
	{
		label: "Highest rated",
		value: "rating",
		sort: { rating: -1 },
	},
];

const FilterModal = ({
	visible,
	selectedCategory,
	selectedSort,
	onClose,
	onApply,
}: FilterModalProps) => {
	const [category, setCategory] = useState<CategoryType | undefined>(
		selectedCategory,
	);
	const [sort, setSort] = useState<SortOption>(selectedSort);

	// Refresh the draft selections whenever the modal opens.
	useEffect(() => {
		if (visible) {
			setCategory(selectedCategory);
			setSort(selectedSort);
		}
	}, [visible, selectedCategory, selectedSort]);

	const handleApply = () => {
		onApply({ category, sort });
		onClose();
	};

	const handleClear = () => {
		setCategory(undefined);
		setSort("latest");
	};

	return (
		<Modal
			visible={visible}
			transparent
			animationType="slide"
			onRequestClose={onClose}
		>
			<View className="flex-1 justify-end bg-black/40">
				<View className="rounded-t-3xl bg-white p-5">
					<View className="mb-5 flex-row items-center justify-between">
						<Text className="text-xl font-bold text-gray-900">Filters</Text>
						<TouchableOpacity onPress={onClose}>
							<Ionicons name="close" size={24} color="#111827" />
						</TouchableOpacity>
					</View>

					<Text className="mb-3 font-semibold text-gray-800">Category</Text>
					<View className="mb-5 flex-row flex-wrap gap-2">
						{categories.map((item) => {
							const value = item === selectedCategory ? selectedCategory : item;
							const isSelected = category === value;

							return (
								<TouchableOpacity
									key={item}
									onPress={() => setCategory(value)}
									className={`rounded-full border px-4 py-2 ${
										isSelected
											? "border-gray-900 bg-gray-900"
											: "border-gray-300 bg-white"
									}`}
								>
									<Text className={isSelected ? "text-white" : "text-gray-700"}>
										{item}
									</Text>
								</TouchableOpacity>
							);
						})}
					</View>

					<Text className="mb-3 font-semibold text-gray-800">Sort by</Text>
					{sortOptions.map((option) => (
						<TouchableOpacity
							key={option.value}
							onPress={() => setSort(option.value)}
							className="mb-3 flex-row items-center gap-3"
						>
							<Ionicons
								name={
									sort === option.value ? "radio-button-on" : "radio-button-off"
								}
								size={20}
								color={sort === option.value ? "#111827" : "#9CA3AF"}
							/>
							<Text className="text-gray-800">{option.label}</Text>
						</TouchableOpacity>
					))}

					<View className="mt-3 flex-row gap-3">
						<TouchableOpacity
							onPress={handleClear}
							className="flex-1 items-center rounded-xl border border-gray-300 py-3"
						>
							<Text className="font-semibold text-gray-800">Clear</Text>
						</TouchableOpacity>

						<TouchableOpacity
							onPress={handleApply}
							className="flex-1 items-center rounded-xl bg-gray-900 py-3"
						>
							<Text className="font-semibold text-white">Apply filters</Text>
						</TouchableOpacity>
					</View>
				</View>
			</View>
		</Modal>
	);
};

export default FilterModal;
