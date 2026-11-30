import { useState } from "react";
import {
	KeyboardAvoidingView,
	Platform,
	ScrollView,
	Text,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { Link, Redirect, useRouter } from "expo-router";
import { useAuth, useSignIn } from "@clerk/expo";

import AuthInput from "@/components/auth/AuthInput";
import AuthButton from "@/components/auth/AuthButton";
import AuthHeader from "@/components/auth/AuthHeader";
import VerificationForm from "@/components/auth/VerificationForm";

const SignInScreen = () => {
	const { isSignedIn } = useAuth();
	const { signIn } = useSignIn();
	const router = useRouter();
	const [emailAddress, setEmailAddress] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [needsClientTrust, setNeedsClientTrust] = useState(false);
	const [code, setCode] = useState("");

	const onSignInPress = async () => {
		if (loading) return;

		if (!emailAddress.trim() || !password) {
			Toast.show({
				type: "error",
				text1: "Missing Fields",
				text2: "Enter your email and password",
			});
			return;
		}

		setLoading(true);

		try {
			const { error } = await signIn.password({
				emailAddress: emailAddress.trim().toLowerCase(),
				password,
			});

			if (error) {
				Toast.show({
					type: "error",
					text1: "Sign In Failed",
					text2: error.message,
				});
				return;
			}
			if (signIn.status === "needs_client_trust") {
				const supportsEmailCode = signIn.supportedSecondFactors?.some(
					(factor) => factor.strategy === "email_code",
				);

				if (!supportsEmailCode) {
					Toast.show({
						type: "error",
						text1: "Verification required",
						text2:
							"This sign-in requires a verification method not handled by this screen.",
					});
					return;
				}

				const { error: codeError } = await signIn.mfa.sendEmailCode();

				if (codeError) {
					Toast.show({
						type: "error",
						text1: "Could not send code",
						text2: codeError.message,
					});
					return;
				}

				setNeedsClientTrust(true);
				return;
			}

			if (signIn.status === "complete") {
				// Keep your existing signIn.finalize(...) code here.
				const { error: finalizeError } = await signIn.finalize();

				if (finalizeError) {
					throw new Error(finalizeError.message);
				}

				Toast.show({
					type: "success",
					text1: "Success",
					text2: "Sign in successful",
				});

				router.replace("/");
			}
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Sign In Failed",
				text2: error instanceof Error ? error.message : "Unable to sign in",
			});
		} finally {
			setLoading(false);
		}
	};

	const onVerifyPress = async () => {
		if (loading || !code.trim()) return;

		setLoading(true);

		try {
			const { error } = await signIn.mfa.verifyEmailCode({
				code: code.trim(),
			});

			if (error) {
				Toast.show({
					type: "error",
					text1: "Verification failed",
					text2: error.message,
				});
				return;
			}

			if (signIn.status === "complete") {
				await signIn.finalize({
					navigate: () => {
						Toast.show({
							type: "success",
							text1: "Success",
							text2: "Sign in successful",
						});
						router.replace("/");
					},
				});
			}
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Verification failed",
				text2: error instanceof Error ? error.message : "Unable to verify code",
			});
		} finally {
			setLoading(false);
		}
	};

	const onResendCode = async () => {
		if (loading) return;

		setLoading(true);

		try {
			const { error } = await signIn.mfa.sendEmailCode();

			if (error) {
				Toast.show({
					type: "error",
					text1: "Resend Failed",
					text2: error.message,
				});
				return;
			}

			Toast.show({
				type: "success",
				text1: "Code Sent",
				text2: "A new verification code has been sent.",
			});
		} catch {
			Toast.show({
				type: "error",
				text1: "Resend Failed",
				text2: "Unable to resend code",
			});
		} finally {
			setLoading(false);
		}
	};
	if (isSignedIn) {
		return <Redirect href={"/"} />;
	}
	return (
		<SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
			<KeyboardAvoidingView
				className="flex-1"
				behavior={Platform.OS === "ios" ? "padding" : "height"}
				keyboardVerticalOffset={0}
			>
				<ScrollView
					contentContainerStyle={{
						flexGrow: 1,
						justifyContent: "center",
						padding: 28,
					}}
					keyboardShouldPersistTaps="handled"
					showsVerticalScrollIndicator={false}
				>
					{needsClientTrust ? (
						<VerificationForm
							code={code}
							onChangeCode={setCode}
							onSubmit={onVerifyPress}
							onResend={onResendCode}
							loading={loading}
						/>
					) : (
						<>
							<AuthHeader title="Welcome Back" subtitle="Sign in to continue" />

							<AuthInput
								label="Email"
								placeholder="user@example.com"
								value={emailAddress}
								onChangeText={setEmailAddress}
								autoCapitalize="none"
								keyboardType="email-address"
							/>

							<AuthInput
								label="Password"
								placeholder="********"
								value={password}
								onChangeText={setPassword}
								secureTextEntry
							/>

							<View className="mt-4">
								<AuthButton
									title="Sign In"
									loading={loading}
									disabled={!emailAddress.trim() || !password}
									onPress={onSignInPress}
								/>
							</View>

							<View className="flex-row justify-center mt-8">
								<Text className="text-secondary">Don't have an account? </Text>

								<Link href="/sign-up">
									<Text className="text-primary font-bold">Sign up</Text>
								</Link>
							</View>
						</>
					)}
				</ScrollView>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

export default SignInScreen;
