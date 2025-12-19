package com.smartedupay.app.SmartEduPay.repository;

import com.smartedupay.app.SmartEduPay.Model.PaymentOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
@Repository
public interface PaymentOrderRepo extends JpaRepository<PaymentOrder, Long> {
    Optional<PaymentOrder> findByOrderId(String orderId);
    Optional<PaymentOrder> findByRazorpayOrderId(String razorpayOrderId);

}
