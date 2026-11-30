import { COLORS, HOME_MENU } from "@/constants";
import { MenuModalProps } from "@/constants/types";
import { useClerk, useUser } from "@clerk/expo";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";

import {
	View,
	Text,
	TouchableOpacity,
	Modal,
	Pressable,
	Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

const MenuModal = ({ menuVisible, closeMenu }: MenuModalProps) => {
	const router = useRouter();
	const { signOut } = useClerk();
	const { user, isLoaded } = useUser();
	const [signedIn, setSignedIn] = useState(false);

	const handleSignOut = async () => {
		closeMenu();

		try {
			await signOut();
		} catch {
			Alert.alert("Sign out failed", "Please try again.");
		}
	};
	useFocusEffect(
		useCallback(() => {
			if (!isLoaded || !user) {
				setSignedIn(false);
				return;
			}

			setSignedIn(true);
		}, [user]),
	);

	return (
		<Modal
			visible={menuVisible}
			transparent
			animationType="fade"
			statusBarTranslucent
			onRequestClose={closeMenu}
		>
			<View className="flex-1 flex-row">
				{/* Backdrop */}
				<Pressable
					className="absolute inset-0 bg-black/50"
					onPress={closeMenu}
				/>

				{/* Drawer */}
				<SafeAreaView className=" w-4/5 flex-1 bg-white" edges={["top"]}>
					{/* Header */}
					<View className="flex-row items-center justify-between border-b border-gray-200 p-5">
						<Text className="text-xl font-bold text-gray-900">Menu</Text>

						<TouchableOpacity
							className="bg-red-50 rounded-md"
							onPress={closeMenu}
						>
							<Ionicons name="close-outline" size={28} color={COLORS.error} />
						</TouchableOpacity>
					</View>

					{/* Menu items */}
					{HOME_MENU.map((item) => (
						<TouchableOpacity
							key={item.id}
							className="border-b border-gray-100 px-5 py-4"
							onPress={() => {
								closeMenu();
								router.push(item.route);
							}}
						>
							<Text className="text-base text-gray-800">{item.title}</Text>
						</TouchableOpacity>
					))}

					{/* Signout and Signin Button */}
					{signedIn ? (
						<View className="">
							<TouchableOpacity
								onPress={handleSignOut}
								className="flex-row items-center justify-center	p-4 border border-red-300 mx-4 mt-2 bg-red-50 rounded-full"
							>
								<Text className="text-red-500 font-bold ml-2">Sign out</Text>
							</TouchableOpacity>
						</View>
					) : (
						<View className="">
							<TouchableOpacity
								onPress={() => {
									(closeMenu(), router.push("/sign-in"));
								}}
								className="flex-row items-center justify-center	p-4 border border-gray-300 mx-4 mt-2 rounded-full"
							>
								<Text className="text-primary font-bold ml-2">Sign in</Text>
							</TouchableOpacity>
						</View>
					)}
				</SafeAreaView>
			</View>
		</Modal>
	);
};

export default MenuModal;
