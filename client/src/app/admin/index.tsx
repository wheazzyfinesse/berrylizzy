import Loading from "@/components/Loading";
import RecentMessageCard from "@/components/RecentMessageCard";
import { getStatusColor } from "@/constants";
import { useGetAdminDashboardStatsQuery } from "@/redux/features/apis/adminApi";
import formatDate from "@/redux/lib/formatDate";
import { formatNaira } from "@/redux/lib/formatNaira";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
	RefreshControl,
	ScrollView,
	Text,
	TouchableOpacity,
	View,
} from "react-native";

export default function AdminDashboard() {
	const router = useRouter();
	const {
		data: stats,
		isLoading,
		isFetching,
		isError,
		refetch,
	} = useGetAdminDashboardStatsQuery();

	const cards = useMemo(
		() => [
			{ label: "Paid revenue", value: formatNaira(stats?.totalRevenue ?? 0) },
			{ label: "Total orders", value: String(stats?.totalOrders ?? 0) },
			{ label: "Delivered orders", value: String(stats?.deliveredOrders ?? 0) },
			{
				label: "Awaiting payment",
				value: String(stats?.pendingPaymentOrders ?? 0),
			},
			{ label: "Total Users", value: String(stats?.totalUsers ?? 0) },
			{ label: "Customers", value: String(stats?.customers ?? 0) },
			{ label: "Admins", value: String(stats?.admin ?? 0) },
			{ label: "Active products", value: String(stats?.activeProducts ?? 0) },
			{
				label: "Contact messages",
				value: String(stats?.totalContactMessages ?? 0),
			},
			{
				label: "Low stock (5 or less)",
				value: String(stats?.lowStockProducts ?? 0),
			},
		],
		[stats],
	);
	if (isLoading) return <Loading />;

	if (isError && !stats) {
		return (
			<View className="flex-1 items-center justify-center bg-surface p-6">
				<Text className="mb-4 text-center text-primary">
					Couldn’t load dashboard statistics.
				</Text>
				<TouchableOpacity
					className="rounded-full bg-primary px-6 py-3"
					onPress={() => void refetch()}
				>
					<Text className="font-semibold text-white">Try again</Text>
				</TouchableOpacity>
			</View>
		);
	}

	return (
		<ScrollView
			className="flex-1 bg-surface p-4"
			refreshControl={
				<RefreshControl
					refreshing={isFetching && !isLoading}
					onRefresh={() => void refetch()}
				/>
			}
		>
			<View className="mb-7">
				<Text className="mb-1 text-2xl font-bold text-primary">Overview</Text>
				<Text className="text-secondary">
					Store performance from your latest database data.
				</Text>
			</View>

			<View className="mb-7 flex-row flex-wrap justify-between">
				{cards.map((card) => (
					<StatCard key={card.label} label={card.label} value={card.value} />
				))}
			</View>

			<View className="mb-6 flex-row justify-between rounded-2xl border border-gray-100 bg-white p-5">
				<View>
					<Text className="text-xs font-semibold uppercase text-secondary">
						Paid orders
					</Text>
					<Text className="mt-1 text-2xl font-bold text-primary">
						{stats?.paidOrders ?? 0}
					</Text>
				</View>
				<View className="items-end">
					<Text className="text-xs font-semibold uppercase text-secondary">
						Awaiting fulfillment
					</Text>
					<Text className="mt-1 text-2xl font-bold text-primary">
						{stats?.pendingFulfillmentOrders ?? 0}
					</Text>
				</View>
			</View>

			{/* Orders Stat */}
			<View className="mb-8">
				<View className="mb-4 flex-row items-center justify-between">
					<Text className="text-xl font-bold text-primary">Recent orders</Text>
					<TouchableOpacity onPress={() => router.push("/admin/orders")}>
						<Text className="font-semibold text-primary">View all</Text>
					</TouchableOpacity>
				</View>

				{!stats?.recentOrders.length ? (
					<View className="items-center rounded-2xl border border-gray-100 bg-white p-6">
						<Text className="text-secondary">No orders yet.</Text>
					</View>
				) : (
					stats.recentOrders.map((order) => {
						const customerName =
							typeof order.user === "object" && order.user
								? order.user.name || order.user.email || "Customer"
								: "Customer";
						const itemCount = order.orderItems.reduce(
							(total, item) => total + item.quantity,
							0,
						);

						return (
							<TouchableOpacity
								key={order._id}
								onPress={() => router.push(`/orders/${order._id}` as any)}
								className="mb-3 rounded-2xl border border-gray-100 bg-white p-4"
							>
								<View className="mb-3 flex-row items-start justify-between">
									<View className="flex-1 pr-3">
										<Text className="font-bold text-primary">
											{order.orderNumber}
										</Text>
										<Text className="mt-1 text-xs text-secondary">
											{customerName} · {itemCount} item
											{itemCount === 1 ? "" : "s"}
										</Text>
									</View>
									<View
										className={`rounded-full px-3 py-1 ${getStatusColor(order.orderStatus)}`}
									>
										<Text className="text-[10px] font-bold uppercase">
											{order.orderStatus}
										</Text>
									</View>
								</View>

								<View className="flex-row items-center justify-between border-t border-gray-100 pt-3">
									<View>
										<Text className="text-xs capitalize text-secondary">
											{order.paymentStatus} · {formatDate(order.createdAt)}
										</Text>
									</View>
									<Text className="font-bold text-primary">
										{formatNaira(order.totalAmount)}
									</Text>
								</View>
							</TouchableOpacity>
						);
					})
				)}
			</View>

			{/* Recent Contact Message */}
			<View className="mb-8">
				<View className="mb-4 flex-row items-center justify-between">
					<Text className="text-xl font-bold text-primary">
						Recent Messages
					</Text>
					<TouchableOpacity onPress={() => router.push("/messages")}>
						<Text className="font-semibold text-primary">View all</Text>
					</TouchableOpacity>
				</View>
				{!stats?.recentContactMessages.length ? (
					<View className="items-center rounded-2xl border border-gray-100 bg-white p-6">
						<Text className="text-secondary">No messages yet.</Text>
					</View>
				) : (
					stats.recentContactMessages.map((recentMessage) => (
						<RecentMessageCard
							key={recentMessage._id}
							message={recentMessage}
						/>
					))
				)}
			</View>
		</ScrollView>
	);
}

const StatCard = ({ label, value }: { label: string; value: string }) => (
	<View className="mb-3 min-h-24 w-[48%] justify-center rounded-2xl border border-gray-100 bg-white p-4">
		<Text className="mb-1 text-xl font-bold text-primary">{value}</Text>
		<Text className="text-xs font-medium uppercase text-secondary">
			{label}
		</Text>
	</View>
);
