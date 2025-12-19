package com.smartedupay.app.SmartEduPay.repository;

import com.smartedupay.app.SmartEduPay.TransactionModel.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction,Long> {
    List<Transaction> findByMobileNumber(String mobileNumber);
    List<Transaction> findAllByOrderByTransactionDateDesc();

}
