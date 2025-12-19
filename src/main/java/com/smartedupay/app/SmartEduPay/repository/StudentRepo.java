package com.smartedupay.app.SmartEduPay.repository;

import com.smartedupay.app.SmartEduPay.Model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface StudentRepo extends JpaRepository<Student,Long> {
    Optional<Student> findByMobileNumber(String mobileNumber);

}
