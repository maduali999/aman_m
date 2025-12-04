// api/pairDevice.ts
import { ensureDeviceKey, getPublicKey } from "../utils/deviceKeys";

const PAIRING_URL = "https://engaged-adequate-lemur.ngrok-free.app/device/pair";

export type PairingResponse = {
  status: "ok" | "already" | "forbidden" | "invalid_key" | "error";
  message: string;
};

export async function autoPairDevice(userEmail: string): Promise<PairingResponse> {
  try {
    // 1️⃣ Ensure private key exists
    const _priv = await ensureDeviceKey(false);

    // 2️⃣ Derive public key (compressed hex)
    const publicKey = await getPublicKey();

    // 3️⃣ Send to backend
    const res = await fetch(PAIRING_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: userEmail, publicKey }),
    });

    const json = await res.json();

    if (!res.ok) {
      // backend should always send { status, message }
      const status = json.status || "error";
      const message = json.message || "Pairing failed";
      console.error("Pairing HTTP error:", status, message);
      return { status, message };
    }

    console.log("Pairing success:", json);
    return json as PairingResponse;
  } catch (err: any) {
    console.error("Pairing network error:", err);
    return {
      status: "error",
      message: err?.message || "Network error during pairing",
    };
  }
}
