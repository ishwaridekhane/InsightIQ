package com.insightiq.controller;

import com.insightiq.service.AnalyticsService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AnalyticsController {

    private final AnalyticsService service;

    public AnalyticsController(AnalyticsService service) {
        this.service=service;
    }

    @PostMapping("/upload")
    public Map<String,Object> upload(
        @RequestParam("file") MultipartFile file) {
        return service.upload(file);
    }

    @GetMapping("/dashboard")
    public Map<String,Object> dashboard(
        @RequestParam(defaultValue="") String category,
        @RequestParam(defaultValue="") String region) {
        return service.dashboard(category,region);
    }

    @DeleteMapping("/records")
    public Map<String,String> clear() {
        service.clear();
        return Map.of("status","cleared");
    }
}
