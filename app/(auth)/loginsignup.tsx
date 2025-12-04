// app/(auth)/loginsignup.tsx
import { router } from "expo-router";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { useState } from "react";
import { Alert, Button, Text, TextInput, View } from "react-native";

import { autoPairDevice } from "../../api/pairDevice";
import { auth } from "../../firebaseConfig";

import { bytesToHex } from "@noble/hashes/utils";
import { ensureDeviceKey, getPublicKey, resetDeviceKey } from "../../utils/deviceKeys";

export default function LoginSignup() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isLogin = mode === "login";

  const handleSubmit = async () => {
    try {
      let userCred;

      if (isLogin) {
        userCred = await signInWithEmailAndPassword(auth, email, password);
      } else {
        userCred = await createUserWithEmailAndPassword(auth, email, password);
      }

      const user = userCred.user;

      // 1️⃣ Pair device with backend
      const result = await autoPairDevice(email);

      if (result.status === "forbidden") {
        // Device key is already registered to another user
        Alert.alert(
          "Device Not Allowed",
          "This device is registered to another account."
        );
        await auth.signOut();
        return;
      }

      if (result.status === "invalid_key") {
        // Our local key is corrupt or invalid → reset and force re-login
        await resetDeviceKey();
        Alert.alert(
          "Key Reset",
          "Your device key was invalid and has been reset. Please log in again."
        );
        await auth.signOut();
        return;
      }

      if (result.status !== "ok" && result.status !== "already") {
        Alert.alert("Pairing Error", result.message || "Could not pair device.");
        await auth.signOut();
        return;
      }

      // 2️⃣ Debug log current key state
      const priv = await ensureDeviceKey(false);
      const pub = await getPublicKey();

      console.log("====================================");
      console.log("🔐 DEVICE KEY CHECK (after login)");
      console.log("User email:", user.email);
      console.log("Private key (hex):", bytesToHex(priv));
      console.log("Public key (hex):", pub);
      console.log("Pairing status:", result.status);
      console.log("====================================");

      // 3️⃣ All good → go into app
      router.replace("/(tabs)");

    } catch (err: any) {
      console.log("Login error:", err);
      Alert.alert("Error", err.message);
    }
  };

  return (
    <View style={{ padding: 24 }}>
      <Text style={{ fontSize: 28, fontWeight: "bold" }}>
        {isLogin ? "Login" : "Sign Up"}
      </Text>

      <TextInput
        placeholder="Email"
        autoCapitalize="none"
        style={{ marginTop: 20, borderWidth: 1, padding: 10 }}
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        style={{ marginTop: 10, borderWidth: 1, padding: 10 }}
        value={password}
        onChangeText={setPassword}
      />

      <Button
        title={isLogin ? "Log In" : "Create Account"}
        onPress={handleSubmit}
      />

      <Button
        title={
          isLogin
            ? "Don't have an account? Sign Up"
            : "Already have an account? Log In"
        }
        onPress={() => setMode(isLogin ? "signup" : "login")}
      />

      <Button
        title="Back to Home"
        onPress={() => router.push("/")}
        color="gray"
      />
    </View>
  );
}
