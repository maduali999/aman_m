// app/test-keys.tsx
import { bytesToHex } from "@noble/hashes/utils";
import { Button, Text, View } from "react-native";
import { ensureDeviceKey, getPublicKey, signMessage } from "../utils/deviceKeys";

export default function TestKeysScreen() {
  const test = async () => {
    try {
      const priv = await ensureDeviceKey();
      const pub = await getPublicKey();
      const sig = await signMessage("Hello World");

      alert(
        "Private key (hex): " + bytesToHex(priv) +
        "\nPublic key: " + pub +
        "\nSignature: " + sig
      );
    } catch (e: any) {
      alert("Error: " + e.message);
    }
  };

  return (
    <View style={{ padding: 30 }}>
      <Text style={{ fontSize: 20, marginBottom: 20 }}>Device Key Test</Text>
      <Button title="Run Key Test" onPress={test} />
    </View>
  );
}
