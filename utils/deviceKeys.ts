// utils/deviceKeys.ts
import { p256 } from "@noble/curves/p256";
import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex, hexToBytes, randomBytes } from "@noble/hashes/utils";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const KEY_TAG = "device_private_key_hex";

/**
 * Low-level: save private key hex into secure storage
 */
async function savePrivateKeyHex(hex: string) {
  if (Platform.OS === "ios") {
    // iOS: store in keychain; THIS_DEVICE_ONLY ensures it won't survive device restore to a different phone
    await SecureStore.setItemAsync(
      KEY_TAG,
      hex,
      {
        keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
      } as SecureStore.SecureStoreOptions
    );
  } else {
    // Android: normal encrypted storage
    await SecureStore.setItemAsync(KEY_TAG, hex);
  }
}

/**
 * Generate and store a persistent P-256 private key
 */
export async function generateDeviceKey(): Promise<Uint8Array> {
  // private key: 32 random bytes
  const priv = randomBytes(32);
  await savePrivateKeyHex(bytesToHex(priv));
  return priv;
}

/**
 * Delete the current device key (used when backend says "forbidden")
 */
export async function resetDeviceKey(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY_TAG);
}

/**
 * Load or generate a private key
 *
 * @param forceNew - if true, will delete any existing key and create a new one
 */
export async function ensureDeviceKey(forceNew: boolean = false): Promise<Uint8Array> {
  if (forceNew) {
    await resetDeviceKey();
  }

  const stored = await SecureStore.getItemAsync(KEY_TAG);
  if (stored) {
    return hexToBytes(stored);
  }

  return await generateDeviceKey();
}

/**
 * Get current public key (compressed P-256) as hex string
 */
export async function getPublicKey(): Promise<string> {
  const priv = await ensureDeviceKey(false);
  const pub = p256.getPublicKey(priv, true); // compressed (33 bytes)
  return bytesToHex(pub);
}

/**
 * Sign a message with ECDSA P-256 / SHA-256
 * Returns signature as hex string
 */
export async function signMessage(message: string): Promise<string> {
  const priv = await ensureDeviceKey(false);
  const msgBytes = new TextEncoder().encode(message);
  const hash = sha256(msgBytes);
  const sig = p256.sign(hash, priv);
  return sig.toCompactHex(); // 64-byte compact hex
}
