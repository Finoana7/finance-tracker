package com.ibonia.finance.controller;

import com.ibonia.finance.dto.query.MonthlySummaryResponse;
import com.ibonia.finance.service.query.SummaryQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.time.YearMonth;

@RestController
@RequestMapping("/api/accounts/{accountId}/summary")
@RequiredArgsConstructor
public class SummaryController {

    private final SummaryQueryService summaryQueryService;

    @GetMapping
    public MonthlySummaryResponse getSummary(
            @PathVariable Long accountId,
            @RequestParam String month) { // format "2026-07", obligatoire ici (contrairement à Transaction où c'est optionnel)
        return summaryQueryService.getMonthlySummary(accountId, YearMonth.parse(month));
    }
}