import { router } from "expo-router";
import { signOut } from "firebase/auth";
import { Button, Text, View } from "react-native";
import { auth } from "../../firebaseConfig";

export default function HomeScreen() {
  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace("/(auth)/loginsignup");
    } catch (err: any) {
      alert("Logout failed: " + err.message);
    }
  };

  return (
    <View style={{ padding: 24 }}>
      <Text style={{ fontSize: 24, fontWeight: "bold" }}>Welcome!</Text>

      <Button title="Logout" onPress={handleLogout} />

      <View style={{ marginTop: 20 }}>
        <Button
          title="Test Device Keys"
          onPress={() => router.push("/test-keys")}
        />
      </View>
    </View>
  );
}
