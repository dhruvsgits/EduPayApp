import type { CreateOrderResponse, NewStudentPayload, PaymentType, Student, Transaction } from "./types";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api";

interface ApiErrorBody {
  error?: string;
  message?: string;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers
    },
    ...options
  });

  if (!response.ok) {
    let body: ApiErrorBody = {};
    try {
      body = (await response.json()) as ApiErrorBody;
    } catch {
      body = {};
    }
    throw new Error(body.error ?? body.message ?? `Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export const api = {
  health: () => request<string>("/test"),
  getStudent: (mobileNumber: string) => request<Student>(`/student/${encodeURIComponent(mobileNumber)}`),
  getStudents: () => request<Student[]>("/students"),
  createStudent: (payload: NewStudentPayload) =>
    request<Student>("/student", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  createPaymentOrder: (payload: { mobileNumber: string; type: PaymentType; amount: number }) =>
    request<CreateOrderResponse>("/payment/create-order", {
      method: "POST",
      body: JSON.stringify({
        mobileNumber: payload.mobileNumber,
        type: payload.type,
        amount: String(payload.amount)
      })
    }),
  verifyPayment: (payload: {
    orderId: string;
    razorpayPaymentId: string;
    razorpayOrderId: string;
    razorpaySignature: string;
  }) =>
    request<{ status: string }>("/payment/verify", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  getTransactions: (mobileNumber: string) => request<Transaction[]>(`/transactions/${encodeURIComponent(mobileNumber)}`),
  getAllTransactions: () => request<Transaction[]>("/transactions")
};
