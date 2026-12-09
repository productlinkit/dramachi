// Payment adapter. The checkout UI only talks to these functions, so swapping the simulation for the
// real providers touches this file alone.
//
// Real integration (needs a backend; merchant credentials must never ship in the browser):
//   Pulsa / carrier billing (DCB) via LinkIT360
//     1. POST {backend}/pay/dcb/charge   { msisdn, productId, amount }  -> backend calls LinkIT360,
//        LinkIT360 sends the subscriber an SMS PIN, returns a transaction id.
//     2. POST {backend}/pay/dcb/confirm  { txId, pin }                 -> charge is captured.
//     3. LinkIT360 notifies the backend (callback URL) on success, failure and renewals; the backend
//        updates the subscription and the app reads it back.
//   E-wallet / QRIS: create the charge on the backend with the PSP of choice, redirect to the wallet
//   (deeplink) or show the QR string it returns, then poll or listen for the paid status.
//
// Until that backend exists, everything below is simulated and nothing is charged.

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const txId = () => `SIM-${Date.now().toString(36).toUpperCase()}`;

export const SIMULATED = true;

// Start a charge. Returns what the UI must do next.
export async function startCharge({ method, phone, wallet, amount }) {
  await wait(250);
  if (method === "pulsa") return { status: "pin_required", txId: txId(), msisdn: phone, provider: "LinkIT360" };
  if (method === "qris") return { status: "awaiting_scan", txId: txId(), qr: `00020101021226QRIS.SIM.${amount}` };
  return { status: "awaiting_wallet", txId: txId(), wallet };
}

// Pulsa: confirm with the SMS PIN the operator sent.
export async function confirmPin(tx, pin) {
  await wait(1200);
  if (!/^\d{6}$/.test(pin)) return { status: "failed", reason: "invalid_pin" };
  return { status: "paid", txId: tx.txId };
}

// QRIS and e-wallets: wait until the provider reports the payment.
export async function awaitPaid(tx) {
  await wait(1400);
  return { status: "paid", txId: tx.txId };
}
