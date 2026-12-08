package com.insightiq.service;

import com.insightiq.model.SalesRecord;
import com.insightiq.repository.SalesRepository;
import org.apache.commons.csv.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final SalesRepository repository;

    public AnalyticsService(SalesRepository repository) {
        this.repository=repository;
    }

    @Transactional
    public Map<String,Object> upload(MultipartFile file) {
        if(file.isEmpty() || file.getSize()>5242880) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,"Invalid file size");
        }

        List<SalesRecord> records=new ArrayList<>();

        try (
            Reader reader=new InputStreamReader(
                file.getInputStream(),StandardCharsets.UTF_8);
            CSVParser parser=CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .setTrim(true)
                .get().parse(reader)
        ) {
            for(CSVRecord row:parser) {
                SalesRecord s=new SalesRecord();

                s.saleDate=LocalDate.parse(row.get("date"));
                s.category=row.get("category").trim();
                s.product=row.get("product").trim();
                s.region=row.get("region").trim();
                s.quantity=Integer.parseInt(row.get("quantity"));
                s.unitPrice=new BigDecimal(row.get("unit_price"));
                s.unitCost=new BigDecimal(row.get("unit_cost"));

                if(s.category.isBlank() || s.product.isBlank()
                    || s.region.isBlank() || s.quantity<=0
                    || s.unitPrice.signum()<0
                    || s.unitCost.signum()<0
                    || s.unitPrice.scale()>2
                    || s.unitCost.scale()>2) {
                    throw new IllegalArgumentException("Invalid row");
                }

                BigDecimal quantity=BigDecimal.valueOf(s.quantity);

                s.revenue=s.unitPrice.multiply(quantity);
                s.profit=s.unitPrice.subtract(s.unitCost)
                    .multiply(quantity);

                records.add(s);

                if(records.size()>10000) {
                    throw new IllegalArgumentException("Too many rows");
                }
            }
        } catch(Exception e) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid CSV. Check headers and row values.");
        }

        if(records.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,"No sales records found");
        }

        repository.deleteAllInBatch();
        repository.saveAll(records);

        return Map.of("imported",records.size());
    }

    public Map<String,Object> dashboard(String category,String region) {

        List<SalesRecord> all=repository.findAll();

        List<SalesRecord> data=all.stream()
            .filter(s -> category.isBlank() ||
                s.category.equalsIgnoreCase(category))
            .filter(s -> region.isBlank() ||
                s.region.equalsIgnoreCase(region))
            .toList();

        BigDecimal revenue=data.stream()
            .map(s -> s.revenue)
            .reduce(BigDecimal.ZERO,BigDecimal::add);

        BigDecimal profit=data.stream()
            .map(s -> s.profit)
            .reduce(BigDecimal.ZERO,BigDecimal::add);

        long units=data.stream()
            .mapToLong(s -> s.quantity).sum();

        Map<String,BigDecimal> monthly=new TreeMap<>();
        Map<String,BigDecimal> categories=new TreeMap<>();
        Map<String,BigDecimal> regions=new TreeMap<>();
        Map<String,BigDecimal> products=new TreeMap<>();

        for(SalesRecord s:data) {
            monthly.merge(YearMonth.from(s.saleDate).toString(),
                s.revenue,BigDecimal::add);

            categories.merge(s.category,s.revenue,BigDecimal::add);
            regions.merge(s.region,s.revenue,BigDecimal::add);
            products.merge(s.product,s.revenue,BigDecimal::add);
        }

        String topProduct=products.entrySet().stream()
            .max(Map.Entry.comparingByValue())
            .map(Map.Entry::getKey).orElse("N/A");

        double margin=revenue.signum()==0 ? 0 :
            profit.doubleValue()/revenue.doubleValue()*100;

        Map<String,Object> result=new LinkedHashMap<>();

        result.put("revenue",revenue);
        result.put("profit",profit);
        result.put("units",units);
        result.put("transactions",data.size());
        result.put("margin",margin);
        result.put("topProduct",topProduct);
        result.put("monthly",monthly);
        result.put("categoryRevenue",categories);
        result.put("regionRevenue",regions);
        result.put("categories",all.stream()
            .map(s -> s.category).distinct().sorted().toList());
        result.put("regions",all.stream()
            .map(s -> s.region).distinct().sorted().toList());
        result.put("records",data.stream().limit(100).toList());

        return result;
    }

    @Transactional
    public void clear() {
        repository.deleteAllInBatch();
    }
}
