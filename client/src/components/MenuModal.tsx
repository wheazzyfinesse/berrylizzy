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
			onRequestClose={closeMenu}
		>
			{/* Drawer */}
			<SafeAreaView className=" bg-white" edges={["top"]}>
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
						className="border-b border-gray-100 px-5 gap-4 py-4 flex-row items-center"
						onPress={() => {
							closeMenu();
							router.push(item.route);
						}}
					>
						<Ionicons name={item.icon} size={20} color={COLORS.primary} />
						<Text className="text-base text-gray-800">{item.title}</Text>
					</TouchableOpacity>
				))}

				{/* Signout and Signin Button */}
				{signedIn ? (
					<View className="mb-4">
						<TouchableOpacity
							onPress={handleSignOut}
							className="flex-row items-center justify-center	p-4 border border-red-300 mx-4 mt-2 bg-red-50 rounded-full"
						>
							<Text className="text-red-500 font-bold ml-2">Sign out</Text>
						</TouchableOpacity>
					</View>
				) : (
					<View className="mb-4">
						<TouchableOpacity
							onPress={() => {
								(closeMenu(), router.push("/sign-in"));
							}}
							className="flex-row items-center justify-center	p-4 border border-gray-300 mx-4 mt-2 rounded-full"
						>
							<Text className="text-primary font-bold ml-2">
								Sign in / Sign up
							</Text>
						</TouchableOpacity>
					</View>
				)}
			</SafeAreaView>
			<TouchableOpacity onPress={closeMenu} className="flex-1 bg-black/40" />

			{/* </View> */}
		</Modal>
	);
};

export default MenuModal;
