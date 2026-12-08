package com.insightiq.repository;

import com.insightiq.model.SalesRecord;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SalesRepository extends JpaRepository<SalesRecord,Long> {
}
