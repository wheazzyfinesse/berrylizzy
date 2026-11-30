import { useCallback, useState } from "react";
import {
	ActivityIndicator,
	KeyboardAvoidingView,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import Toast from "react-native-toast-message";
import {
	useCreateProductReviewMutation,
	useDeleteProductReviewMutation,
	useGetMyProductReviewQuery,
	useGetProductReviewsQuery,
	useUpdateProductReviewMutation,
} from "@/redux/features/apis/productApi";
import Ionicons from "@react-native-vector-icons/ionicons";
import ReviewForm from "./ReviewForm";
import { useFocusEffect } from "expo-router";

type Props = {
	productId: string;
};

const ReviewSection = ({ productId }: Props) => {
	const [rating, setRating] = useState(5);
	const [comment, setComment] = useState("");
	const [editReview, setEditReview] = useState(false);

	const {
		data: reviews = [],
		isLoading: reviewsLoading,
		isError: reviewsError,
		refetch: refetchReviews,
	} = useGetProductReviewsQuery(productId);

	const {
		data: myReviewData,
		isLoading: myReviewLoading,
		refetch: refetchMyReview,
	} = useGetMyProductReviewQuery(productId);

	const [createReview, { isLoading: creating }] =
		useCreateProductReviewMutation();
	const [updateReview, { isLoading: updating }] =
		useUpdateProductReviewMutation();
	const [deleteReview, { isLoading: deleting }] =
		useDeleteProductReviewMutation();

	const myReview = myReviewData?.review ?? null;
	const saving = creating || updating;
	const busy = saving || deleting;

	const beginEditing = () => {
		if (!myReview) return;
		setEditReview(true);
		setRating(myReview.rating);
		setComment(myReview.comment);
	};

	const resetForm = () => {
		setRating(5);
		setComment("");
	};

	const handleSave = async () => {
		const trimmedComment = comment.trim();

		if (!trimmedComment) {
			Toast.show({
				type: "error",
				text1: "Write a review",
				text2: "Add a comment before submitting.",
			});
			return;
		}

		try {
			if (myReview) {
				await updateReview({
					productId,
					reviewId: myReview._id,
					rating,
					comment: trimmedComment,
				}).unwrap();

				Toast.show({
					type: "success",
					text1: "Review updated",
				});
			} else {
				await createReview({
					productId,
					data: { rating, comment: trimmedComment },
				}).unwrap();

				Toast.show({
					type: "success",
					text1: "Review submitted",
				});
			}
			setEditReview(false);
			resetForm();
		} catch {
			Toast.show({
				type: "error",
				text1: "Could not save review",
				text2: "Please try again.",
			});
		}
	};

	const handleDelete = async () => {
		if (!myReview) return;

		try {
			await deleteReview({
				productId,
				reviewId: myReview._id,
			}).unwrap();

			resetForm();
			Toast.show({
				type: "success",
				text1: "Review removed",
			});
		} catch {
			Toast.show({
				type: "error",
				text1: "Could not remove review",
				text2: "Please try again.",
			});
		}
	};

	useFocusEffect(
		useCallback(() => {
			void refetchMyReview();
			void refetchReviews();
		}, [refetchMyReview, refetchReviews]),
	);

	return (
		<View className="mt-6 border-t border-gray-200 pt-5">
			<Text className="mb-4 text-xl font-bold text-primary">Reviews</Text>

			{myReviewLoading ? (
				<ActivityIndicator />
			) : myReview ? (
				editReview ? (
					<ReviewForm
						rating={rating}
						comment={comment}
						busy={busy}
						creating={creating}
						onRatingChange={setRating}
						onCommentChange={setComment}
						onCancelEdit={() => setEditReview(false)}

						onSubmit={handleSave}
					/>
				) : (
					<View className="mb-5 rounded-xl bg-gray-50 p-4">
						<Text className="font-semibold text-primary">
							You already left a review
						</Text>
					</View>
				)
			) : myReviewData?.canReview ? (
				<ReviewForm
					rating={rating}
					comment={comment}
					busy={busy}
					onCancelEdit={() => setEditReview(false)}
					creating={creating}
					onRatingChange={setRating}
					onCommentChange={setComment}
					onSubmit={handleSave}
				/>
			) : (
				<Text className="mb-4 text-secondary">
					Purchase and receive this product to leave a review.
				</Text>
			)}

			{/* Display All reviews */}
			{reviewsLoading ? (
				<ActivityIndicator />
			) : reviewsError ? (
				<TouchableOpacity onPress={() => void refetchReviews()}>
					<Text className="text-red-600">
						Couldn’t load reviews. Tap to retry.
					</Text>
				</TouchableOpacity>
			) : reviews.length === 0 ? (
				<Text className="text-secondary">No reviews yet.</Text>
			) : (
				reviews.map((review) => {
					const isMyReview =
						myReview?._id != null &&
						String(myReview._id) === String(review._id);
					console.log(isMyReview);

					return (
						<View
							key={review._id}
							className="mb-3 rounded-xl flex-row border justify-between border-gray-100 p-4"
						>
							<View className=" ">
								<Text className="font-semibold text-primary">
									{review.user?.name ?? "Customer"}
								</Text>

								<Text className="mt-2 text-primary">{review.comment}</Text>
								<Text className="mt-2 text-xs text-secondary">
									{new Date(review.createdAt).toLocaleDateString()}
								</Text>
							</View>
							<View>
								<View className="flex-row">
									<Text className="text-amber-500">
										{"★".repeat(review.rating)}
									</Text>
									<Text className="text-secondary">
										{"★".repeat(5 - review.rating)}
									</Text>
								</View>
								{isMyReview && (
									<View className="flex-row justify-between">
										<TouchableOpacity disabled={busy} onPress={beginEditing}>
											<Ionicons name="create-outline" size={20} />
										</TouchableOpacity>

										<TouchableOpacity disabled={busy} onPress={handleDelete}>
											<Ionicons name="trash-outline" size={20} />
										</TouchableOpacity>
									</View>
								)}
							</View>
						</View>
					);
				})
			)}
		</View>
	);
};

export default ReviewSection;
