package com.smartedupay.app.SmartEduPay.service;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.smartedupay.app.SmartEduPay.Model.PaymentOrder;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
@Service
public class RazorpayService {
    @Value("$rzp_test_RaV6uKNYol6tx0")
    private String keyId;

    @Value("$C7jU4pRcq217GwaasKwx6Tnf")
    private String keySecret;

    public PaymentOrder createOrder(PaymentOrder paymentOrder) throws RazorpayException {
        RazorpayClient razorpayClient = new RazorpayClient(keyId, keySecret);

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", paymentOrder.getAmount() * 100);
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", paymentOrder.getReceipt());

        Order order = razorpayClient.orders.create(orderRequest);

        paymentOrder.setRazorpayOrderId(order.get("id"));
        paymentOrder.setStatus("PENDING");
        return paymentOrder;
    }

    public String getKeyId() {
        return keyId;
    }
}
