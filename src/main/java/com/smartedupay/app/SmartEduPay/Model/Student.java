package com.smartedupay.app.SmartEduPay.Model;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "students")
public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String mobileNumber;

    private String name;
    private String email;
    private String rollNumber;
    private String department;
    private String semester;
    private String course;

    private Double totalFees;
    private Double paidFees;
    private Double pendingFees;
    private Double canteenDues;
    private Double fines;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Constructors
    public Student() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        this.paidFees = 0.0;
        this.pendingFees = 0.0;
        this.canteenDues = 0.0;
        this.fines = 0.0;
    }


    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getMobileNumber() { return mobileNumber; }
    public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRollNumber() { return rollNumber; }
    public void setRollNumber(String rollNumber) { this.rollNumber = rollNumber; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getSemester() { return semester; }
    public void setSemester(String semester) { this.semester = semester; }

    public String getCourse() { return course; }
    public void setCourse(String course) { this.course = course; }

    public Double getTotalFees() { return totalFees; }
    public void setTotalFees(Double totalFees) {
        this.totalFees = totalFees;
        this.pendingFees = totalFees - this.paidFees;
    }

    public Double getPaidFees() { return paidFees; }
    public void setPaidFees(Double paidFees) {
        this.paidFees = paidFees;
        this.pendingFees = this.totalFees - paidFees;
    }

    public Double getPendingFees() { return pendingFees; }
    public void setPendingFees(Double pendingFees) { this.pendingFees = pendingFees; }

    public Double getCanteenDues() { return canteenDues; }
    public void setCanteenDues(Double canteenDues) { this.canteenDues = canteenDues; }

    public Double getFines() { return fines; }
    public void setFines(Double fines) { this.fines = fines; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}


