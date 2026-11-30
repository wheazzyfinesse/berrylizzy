import { COLORS } from "@/constants";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

type ReviewFormProps = {
	rating: number;
	comment: string;
	busy: boolean;
	creating: boolean;
	onRatingChange: (rating: number) => void;
	onCommentChange: (comment: string) => void;
	onCancelEdit: () => void;

	onSubmit: () => void;
};

const ReviewForm = ({
	rating,
	comment,
	busy,
	creating,
	onRatingChange,
	onCommentChange,
	onCancelEdit,
	onSubmit,
}: ReviewFormProps) => {
	return (
		<View className="mb-5 rounded-xl bg-gray-50 p-4">
			<View className="flex-row justify-between items-center">
				<Text className="mb-2 font-semibold text-primary">Leave a review</Text>
				<TouchableOpacity
					onPress={onCancelEdit}
					className="bg-red-50 rounded-md"
				>
					<Ionicons name="close" size={20} color={COLORS.error} />
				</TouchableOpacity>
			</View>

			<View className="mb-3 flex-row">
				{[1, 2, 3, 4, 5].map((value) => (
					<TouchableOpacity
						key={value}
						accessibilityRole="button"
						accessibilityLabel={`Rate ${value} out of 5`}
						disabled={busy}
						onPress={() => onRatingChange(value)}
					>
						<Text
							className={`mr-1 text-2xl ${
								value <= rating ? "text-amber-500" : "text-secondary"
							}`}
						>
							★
						</Text>
					</TouchableOpacity>
				))}
			</View>

			<TextInput
				className="min-h-24 rounded-lg border border-gray-200 bg-white p-3 text-primary"
				multiline
				maxLength={2000}
				value={comment}
				onChangeText={onCommentChange}
				placeholder="Share your experience"
				textAlignVertical="top"
			/>

			<TouchableOpacity
				className="mt-3 items-center rounded-full bg-primary py-3"
				disabled={busy}
				onPress={onSubmit}
			>
				<Text className="font-semibold text-white">
					{creating ? "Submitting…" : "Submit review"}
				</Text>
			</TouchableOpacity>
		</View>
	);
};

export default ReviewForm;
