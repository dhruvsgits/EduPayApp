package com.smartedupay.app.SmartEduPay.service;

import com.smartedupay.app.SmartEduPay.Model.Student;
import com.smartedupay.app.SmartEduPay.TransactionModel.Transaction;
import com.smartedupay.app.SmartEduPay.repository.StudentRepo;
import com.smartedupay.app.SmartEduPay.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class PaymentService {

    @Autowired
    private StudentRepo studentRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    public Student getStudentByMobile(String mobileNumber) {
        return studentRepository.findByMobileNumber(mobileNumber).orElse(null);
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Student createStudent(Student student) {

        if (student.getTotalFees() != null && student.getPaidFees() == null) {
            student.setPaidFees(0.0);
        }
        if (student.getTotalFees() != null && student.getPaidFees() != null) {
            student.setPendingFees(student.getTotalFees() - student.getPaidFees());
        }
        if (student.getCanteenDues() == null) {
            student.setCanteenDues(0.0);
        }
        if (student.getFines() == null) {
            student.setFines(0.0);
        }
        return studentRepository.save(student);
    }

    public Transaction processPayment(String mobileNumber, String type, Double amount, String method) {
        Optional<Student> studentOpt = studentRepository.findByMobileNumber(mobileNumber);
        if (!studentOpt.isPresent()) {
            return null;
        }

        Student student = studentOpt.get();
        Transaction transaction = new Transaction();
        transaction.setMobileNumber(mobileNumber);
        transaction.setStudentName(student.getName());
        transaction.setTransactionType(type);
        transaction.setAmount(amount);
        transaction.setPaymentMethod(method);
        transaction.setTransactionId("TXN" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        switch(type) {
            case "FEE":
                Double newPaidFees = (student.getPaidFees() != null ? student.getPaidFees() : 0.0) + amount;
                student.setPaidFees(newPaidFees);
                Double newPendingFees = (student.getTotalFees() != null ? student.getTotalFees() : 0.0) - newPaidFees;
                student.setPendingFees(newPendingFees);
                break;
            case "CANTEEN":
                Double canteenDues = student.getCanteenDues() != null ? student.getCanteenDues() : 0.0;
                student.setCanteenDues(Math.max(0, canteenDues - amount));
                break;
            case "FINE":
                Double fines = student.getFines() != null ? student.getFines() : 0.0;
                student.setFines(Math.max(0, fines - amount));
                break;
        }

        student.setUpdatedAt(LocalDateTime.now());
        studentRepository.save(student);

        return transactionRepository.save(transaction);
    }

    public List<Transaction> getTransactionsByMobile(String mobileNumber) {
        return transactionRepository.findByMobileNumber(mobileNumber);
    }

    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAllByOrderByTransactionDateDesc();
    }
}