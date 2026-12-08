package com.insightiq.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.math.BigDecimal;

@Entity
@Table(name="sales_records")
public class SalesRecord {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    public Long id;

    public LocalDate saleDate;
    public String category;
    public String product;
    public String region;
    public int quantity;

    @Column(precision=19,scale=2)
    public BigDecimal unitPrice;

    @Column(precision=19,scale=2)
    public BigDecimal unitCost;

    @Column(precision=19,scale=2)
    public BigDecimal revenue;

    @Column(precision=19,scale=2)
    public BigDecimal profit;
}
