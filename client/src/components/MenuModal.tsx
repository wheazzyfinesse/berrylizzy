import { COLORS, HOME_MENU } from "@/constants";
import { MenuModalProps } from "@/constants/types";
import { useClerk } from "@clerk/expo";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
const MenuModal = ({ menuVisible, closeMenu }: MenuModalProps) => {
	const router = useRouter();
	const { signOut } = useClerk();
	return (
		<Modal
			visible={menuVisible}
			transparent
			animationType="fade"
			statusBarTranslucent={false}
			onRequestClose={closeMenu}
		>
			<SafeAreaView className="flex-1 bg-surface w-4/5" edges={["top"]}>
				{/* Drawer */}
				<View>
					{/* Header */}
					<View className="flex-row items-center justify-between p-5 border-b border-gray-200">
						<Text className="text-xl font-bold">Menu</Text>

						<TouchableOpacity onPress={closeMenu}>
							<Ionicons name="close-outline" size={28} color={COLORS.primary} />
						</TouchableOpacity>
					</View>

					{HOME_MENU.map((item) => (
						<TouchableOpacity
							key={item.id}
							className="px-5 py-4 border-b border-gray-100"
							onPress={() => {
								closeMenu();
								router.push(item.route);
							}}
						>
							<Text className="text-base">{item.title}</Text>
						</TouchableOpacity>
					))}

					<TouchableOpacity
						className="p-5 border-t border-gray-200"
						onPress={async () => {
							closeMenu();
							await signOut();
						}}
					>
						<Text className="text-accent font-bold">Sign Out</Text>
					</TouchableOpacity>
				</View>

				{/* Close drawer by tapping outside */}
				<TouchableOpacity className="flex-1" onPress={closeMenu} />
			</SafeAreaView>
		</Modal>
	);
};
export default MenuModal;
