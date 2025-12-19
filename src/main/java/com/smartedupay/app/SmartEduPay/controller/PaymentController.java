package com.smartedupay.app.SmartEduPay.controller;

import com.smartedupay.app.SmartEduPay.Model.PaymentOrder;
import com.smartedupay.app.SmartEduPay.Model.Student;
import com.smartedupay.app.SmartEduPay.TransactionModel.Transaction;
import com.smartedupay.app.SmartEduPay.repository.PaymentOrderRepo;
import com.smartedupay.app.SmartEduPay.service.PaymentService;
import com.smartedupay.app.SmartEduPay.service.QRCodeService;
import com.smartedupay.app.SmartEduPay.service.RazorpayService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private RazorpayService razorpayService;

    @Autowired
    private QRCodeService qrCodeService;

    @Autowired
    private PaymentOrderRepo paymentOrderRepository;

    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("Backend is working!");
    }

    @GetMapping("/student/{mobileNumber}")
    public ResponseEntity<?> getStudent(@PathVariable String mobileNumber) {
        try {
            Student student = paymentService.getStudentByMobile(mobileNumber);
            if (student == null) {
                return ResponseEntity.status(404).body(Collections.singletonMap("error", "Student not found"));
            }
            return ResponseEntity.ok(student);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    @GetMapping("/students")
    public ResponseEntity<?> getAllStudents() {
        try {
            return ResponseEntity.ok(paymentService.getAllStudents());
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    @PostMapping("/student")
    public ResponseEntity<?> createStudent(@RequestBody Student student) {
        try {
            Student saved = paymentService.createStudent(student);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Collections.singletonMap("error", e.getMessage()));
        }
    }


    @PostMapping("/payment/create-order")
    public ResponseEntity<?> createPaymentOrder(@RequestBody Map<String, String> payload) {
        try {
            String mobileNumber = payload.get("mobileNumber");
            String type = payload.get("type");
            Double amount = Double.parseDouble(payload.get("amount"));

            Student student = paymentService.getStudentByMobile(mobileNumber);
            if (student == null) {
                return ResponseEntity.status(404).body(Collections.singletonMap("error", "Student not found"));
            }


            PaymentOrder paymentOrder = new PaymentOrder();
            paymentOrder.setOrderId("ORD" + System.currentTimeMillis());
            paymentOrder.setMobileNumber(mobileNumber);
            paymentOrder.setStudentName(student.getName());
            paymentOrder.setAmount(amount);
            paymentOrder.setReceipt("RCPT" + System.currentTimeMillis());
            paymentOrder.setPaymentType(type);


            paymentOrder = razorpayService.createOrder(paymentOrder);


            String paymentUrl = "http://localhost:3000/payment/" + paymentOrder.getOrderId();
            String qrCodeBase64 = qrCodeService.generateQRCode(paymentUrl);
            paymentOrder.setQrCodeData(qrCodeBase64);


            paymentOrder = paymentOrderRepository.save(paymentOrder);

            Map<String, Object> response = new HashMap<>();
            response.put("orderId", paymentOrder.getOrderId());
            response.put("razorpayOrderId", paymentOrder.getRazorpayOrderId());
            response.put("amount", paymentOrder.getAmount());
            response.put("currency", paymentOrder.getCurrency());
            response.put("keyId", razorpayService.getKeyId());
            response.put("qrCode", paymentOrder.getQrCodeData());
            response.put("studentName", student.getName());
            response.put("studentEmail", student.getEmail());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Collections.singletonMap("error", e.getMessage()));
        }
    }


    @PostMapping("/payment/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, String> payload) {
        try {
            String orderId = payload.get("orderId");
            String razorpayPaymentId = payload.get("razorpayPaymentId");
            String razorpayOrderId = payload.get("razorpayOrderId");
            String razorpaySignature = payload.get("razorpaySignature");


            Optional<PaymentOrder> orderOpt = paymentOrderRepository.findByOrderId(orderId);
            if (!orderOpt.isPresent()) {
                return ResponseEntity.status(404).body(Collections.singletonMap("error", "Order not found"));
            }

            PaymentOrder paymentOrder = orderOpt.get();




            paymentOrder.setStatus("SUCCESS");
            paymentOrder.setUpdatedAt(java.time.LocalDateTime.now());
            paymentOrderRepository.save(paymentOrder);


            Transaction transaction = paymentService.processPayment(
                    paymentOrder.getMobileNumber(),
                    paymentOrder.getPaymentType(),
                    paymentOrder.getAmount(),
                    "Razorpay"
            );

            if (transaction != null) {
                transaction.setTransactionId(razorpayPaymentId);
            }

            return ResponseEntity.ok(Collections.singletonMap("status", "success"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Collections.singletonMap("error", e.getMessage()));
        }
    }


    @GetMapping("/payment/qr/{mobileNumber}")
    public ResponseEntity<?> getPaymentQRCode(@PathVariable String mobileNumber) {
        try {
            Student student = paymentService.getStudentByMobile(mobileNumber);
            if (student == null) {
                return ResponseEntity.status(404).body(Collections.singletonMap("error", "Student not found"));
            }

            String paymentUrl = "http://localhost:3000/scan?mobile=" + mobileNumber;
            String qrCodeBase64 = qrCodeService.generateQRCode(paymentUrl);

            Map<String, Object> response = new HashMap<>();
            response.put("qrCode", qrCodeBase64);
            response.put("student", student);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    @GetMapping("/transactions/{mobileNumber}")
    public ResponseEntity<?> getTransactions(@PathVariable String mobileNumber) {
        try {
            return ResponseEntity.ok(paymentService.getTransactionsByMobile(mobileNumber));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    @GetMapping("/transactions")
    public ResponseEntity<?> getAllTransactions() {
        try {
            return ResponseEntity.ok(paymentService.getAllTransactions());
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Collections.singletonMap("error", e.getMessage()));
        }
    }
}