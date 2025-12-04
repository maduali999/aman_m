import { router } from "expo-router";
import { signOut } from "firebase/auth";
import { useEffect } from "react";
import { Button, Text, View } from "react-native";
import { autoPairDevice } from "../../api/pairDevice";
import { auth } from "../../firebaseConfig";

export default function HomeScreen() {
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    // 🔥 Auto-pair device on first login only
    autoPairDevice(user.uid)
      .then((r) => console.log("Pairing result:", r))
      .catch((err) => console.log("Pairing failed:", err));
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/(auth)/loginsignup");
  };

  return (
    <View style={{ padding: 24 }}>
      <Text style={{ fontSize: 24 }}>Welcome!</Text>

      <Button title="Logout" onPress={handleLogout} />

      <View style={{ marginTop: 20 }}>
        <Button
          title="View Keys"
          onPress={() => router.push("/test-keys")}
        />
      </View>
    </View>
  );
}
