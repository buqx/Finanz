package com.finanz.controller;

import com.finanz.dto.StatisticsResponse;
import com.finanz.service.StatisticsService;
import java.time.LocalDate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/statistics")
public class StatisticsController {
    private final StatisticsService statistics;

    public StatisticsController(StatisticsService statistics) {
        this.statistics = statistics;
    }

    @GetMapping
    public StatisticsResponse calculate(@RequestParam LocalDate from, @RequestParam LocalDate to) {
        return statistics.calculate(from, to);
    }
}
