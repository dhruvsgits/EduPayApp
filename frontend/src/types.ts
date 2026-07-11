export type PaymentType = "FEE" | "CANTEEN" | "FINE";
export type Role = "student" | "staff";

export interface Student {
  id: number;
  mobileNumber: string;
  name: string;
  email?: string;
  rollNumber?: string;
  department?: string;
  semester?: string;
  course?: string;
  totalFees?: number;
  paidFees?: number;
  pendingFees?: number;
  canteenDues?: number;
  fines?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Transaction {
  id: number;
  mobileNumber: string;
  studentName: string;
  transactionType: PaymentType | string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  status: "SUCCESS" | "PENDING" | "FAILED" | string;
  transactionDate: string;
}

export interface CreateOrderResponse {
  orderId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
  qrCode: string;
  studentName: string;
  studentEmail?: string;
}

export interface NewStudentPayload {
  mobileNumber: string;
  name: string;
  email?: string;
  rollNumber?: string;
  department?: string;
  semester?: string;
  course?: string;
  totalFees?: number;
  paidFees?: number;
  canteenDues?: number;
  fines?: number;
}
