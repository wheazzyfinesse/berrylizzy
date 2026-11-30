import Header from "@/components/Header";
import { COLORS } from "@/constants";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useClerk, useUser } from "@clerk/expo";
import * as ImagePicker from "expo-image-picker";
import { Redirect, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
	ActivityIndicator,
	Alert,
	Image,
	ScrollView,
	Switch,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { EmailPreferences } from "@/constants/types";

const Settings = () => {
	const router = useRouter();
	const { user, isLoaded, isSignedIn } = useUser();
	const { signOut } = useClerk();

	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [marketingEmails, setMarketingEmails] = useState(false);

	const [savingProfile, setSavingProfile] = useState(false);
	const [savingPassword, setSavingPassword] = useState(false);
	const [savingPreference, setSavingPreference] = useState(false);
	const [uploadingImage, setUploadingImage] = useState(false);
	const [deletingAccount, setDeletingAccount] = useState(false);

	useEffect(() => {
		if (!isLoaded || !user) return;

		setFirstName(user.firstName ?? "");
		setLastName(user.lastName ?? "");

		const preferences = user.unsafeMetadata?.emailPreferences as
			EmailPreferences | undefined;

		setMarketingEmails(preferences?.marketing ?? false);
	}, [isLoaded, user]);

	const saveProfile = async () => {
		if (!user) return;

		if (!firstName.trim() || !lastName.trim()) {
			Toast.show({
				type: "error",
				text1: "Missing name",
				text2: "Enter both your first and last name.",
			});
			return;
		}

		setSavingProfile(true);
		try {
			await user.update({
				firstName: firstName.trim(),
				lastName: lastName.trim(),
			});

			Toast.show({
				type: "success",
				text1: "Success",
				text2: "Profile updated",
			});
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Could not update profile",
				text2: error instanceof Error ? error.message : "Please try again.",
			});
		} finally {
			setSavingProfile(false);
		}
	};

	const uploadProfileImage = async () => {
		if (!user) return;

		try {
			const result = await ImagePicker.launchImageLibraryAsync({
				mediaTypes: ["images"],
				allowsEditing: true,
				aspect: [1, 1],
				quality: 0.8,
				base64: true,
			});

			if (result.canceled) return;

			const asset = result.assets[0];

			if (!asset.base64) return;

			const image = `data:${asset.mimeType ?? "image/jpeg"};base64,${asset.base64}`;

			await user?.setProfileImage({
				file: image,
			});

			await user?.reload();
			Toast.show({
				type: "success",
				text1: "Success",
				text2: "Profile photo updated",
			});
		} catch (error) {
			console.log(error);
			Toast.show({
				type: "error",
				text1: "Could not upload photo",
				text2: error instanceof Error ? error.message : "Please try again.",
			});
		} finally {
			setUploadingImage(false);
		}
	};

	const changePassword = async () => {
		if (!user) return;

		if (!currentPassword || !newPassword || !confirmPassword) {
			Toast.show({
				type: "error",
				text1: "Missing password",
				text2: "Complete all password fields.",
			});
			return;
		}

		if (newPassword !== confirmPassword) {
			Toast.show({
				type: "error",
				text1: "Failed",
				text2: "Passwords do not match",
			});
			return;
		}

		setSavingPassword(true);
		try {
			await user.updatePassword({
				currentPassword,
				newPassword,
				signOutOfOtherSessions: true,
			});

			setCurrentPassword("");
			setNewPassword("");
			setConfirmPassword("");

			Toast.show({
				type: "success",
				text1: "Password updated",
				text2: "Other sessions have been signed out.",
			});
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Could not update password",
				text2:
					error instanceof Error
						? error.message
						: "Check your current password.",
			});
		} finally {
			setSavingPassword(false);
		}
	};

	const updateMarketingPreference = async (enabled: boolean) => {
		if (!user) return;

		const previousValue = marketingEmails;
		setMarketingEmails(enabled);
		setSavingPreference(true);

		try {
			await user.updateMetadata({
				unsafeMetadata: {
					emailPreferences: { marketing: enabled },
				},
			});

			Toast.show({
				type: "success",
				text1: "Success",
				text2: "Email preference saved",
			});
		} catch (error) {
			setMarketingEmails(previousValue);
			Toast.show({
				type: "error",
				text1: "Could not save preference",
				text2: error instanceof Error ? error.message : "Please try again.",
			});
		} finally {
			setSavingPreference(false);
		}
	};

	const deleteAccount = async () => {
		if (!user) return;

		setDeletingAccount(true);
		try {
			await user.delete();
			await signOut();
			router.replace("/sign-in");

			Toast.show({
				type: "success",
				text1: "Success",
				text2: "Account deleted",
			});
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Could not delete account",
				text2: error instanceof Error ? error.message : "Please try again.",
			});
		} finally {
			setDeletingAccount(false);
		}
	};

	const confirmDeleteAccount = () => {
		Alert.alert(
			"Delete your account?",
			"This permanently deletes your Clerk account. You won’t be able to sign in with it again.",
			[
				{ text: "Keep account", style: "cancel" },
				{
					text: "Delete account",
					style: "destructive",
					onPress: () => void deleteAccount(),
				},
			],
		);
	};

	if (!isLoaded) {
		return (
			<View className="flex-1 items-center justify-center bg-surface">
				<ActivityIndicator />
			</View>
		);
	}

	if (!isSignedIn || !user) {
		return <Redirect href="/sign-in" />;
	}

	return (
		<SafeAreaView className="flex-1 bg-surface" edges={["top"]}>
			<Header showBack title="Account Settings" />

			<ScrollView className="flex-1 px-4 pt-4">
				<View className="mb-5 items-center rounded-xl border border-gray-100 bg-white p-5">
					<Image
						source={{ uri: user.imageUrl }}
						className="mb-3 h-24 w-24 rounded-full"
					/>

					<TouchableOpacity
						disabled={uploadingImage}
						onPress={() => void uploadProfileImage()}
						className="rounded-full bg-primary px-5 py-3"
					>
						<Text className="font-semibold text-white">
							{uploadingImage ? "Uploading…" : "Change profile photo"}
						</Text>
					</TouchableOpacity>
				</View>

				<Section title="Personal information">
					<Field
						label="First name"
						value={firstName}
						onChangeText={setFirstName}
					/>
					<Field
						label="Last name"
						value={lastName}
						onChangeText={setLastName}
					/>

					<Text className="mb-4 text-sm text-secondary">
						Email:{" "}
						{user.primaryEmailAddress?.emailAddress ?? "No email address"}
					</Text>

					<PrimaryButton
						title={savingProfile ? "Saving…" : "Save profile"}
						disabled={savingProfile}
						onPress={() => void saveProfile()}
					/>
				</Section>

				<Section title="Change password">
					<Field
						label="Current password"
						value={currentPassword}
						onChangeText={setCurrentPassword}
						secureTextEntry
					/>
					<Field
						label="New password"
						value={newPassword}
						onChangeText={setNewPassword}
						secureTextEntry
					/>
					<Field
						label="Confirm new password"
						value={confirmPassword}
						onChangeText={setConfirmPassword}
						secureTextEntry
					/>

					<PrimaryButton
						title={savingPassword ? "Updating…" : "Update password"}
						disabled={savingPassword}
						onPress={() => void changePassword()}
					/>
				</Section>

				<Section title="Email preferences">
					<View className="flex-row items-center justify-between">
						<View className="mr-4 flex-1">
							<Text className="font-medium text-primary">
								Promotions and updates
							</Text>
							<Text className="mt-1 text-sm text-secondary">
								Receive marketing emails about offers and new products.
							</Text>
						</View>
						<Switch
							value={marketingEmails}
							onValueChange={(value) => void updateMarketingPreference(value)}
							disabled={savingPreference}
							trackColor={{ false: "#D1D5DB", true: COLORS.primary }}
						/>
					</View>
				</Section>

				<Section title="Delete account">
					<Text className="mb-4 text-sm text-secondary">
						Deleting your account is permanent.
					</Text>

					<TouchableOpacity
						disabled={deletingAccount}
						onPress={confirmDeleteAccount}
						className="items-center rounded-full border border-red-300 bg-red-50 py-3"
					>
						<Text className="font-semibold text-red-600">
							{deletingAccount ? "Deleting…" : "Delete account"}
						</Text>
					</TouchableOpacity>
				</Section>
			</ScrollView>
		</SafeAreaView>
	);
};

const Section = ({
	title,
	children,
}: {
	title: string;
	children: React.ReactNode;
}) => (
	<View className="mb-5 rounded-xl border border-gray-100 bg-white p-5">
		<Text className="mb-4 text-lg font-bold text-primary">{title}</Text>
		{children}
	</View>
);

const Field = ({
	label,
	...props
}: React.ComponentProps<typeof TextInput> & { label: string }) => (
	<View className="mb-4">
		<Text className="mb-2 font-medium text-primary">{label}</Text>
		<TextInput
			{...props}
			className="rounded-lg border border-gray-200 bg-white px-3 py-3 text-primary"
			autoCapitalize="none"
		/>
	</View>
);

const PrimaryButton = ({
	title,
	disabled,
	onPress,
}: {
	title: string;
	disabled: boolean;
	onPress: () => void;
}) => (
	<TouchableOpacity
		disabled={disabled}
		onPress={onPress}
		className="items-center rounded-full bg-primary py-3"
	>
		<Text className="font-semibold text-white">{title}</Text>
	</TouchableOpacity>
);

export default Settings;
