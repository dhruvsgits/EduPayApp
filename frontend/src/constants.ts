import type { PaymentType } from "./types";

export const paymentOptions: Array<{ type: PaymentType; label: string; description: string }> = [
  { type: "FEE", label: "Tuition and semester fee", description: "Posts against pending academic fee balance." },
  { type: "CANTEEN", label: "Canteen dues", description: "Clears food service dues recorded by campus office." },
  { type: "FINE", label: "Fine or penalty", description: "Pays library, lab, or administrative fines." }
];
