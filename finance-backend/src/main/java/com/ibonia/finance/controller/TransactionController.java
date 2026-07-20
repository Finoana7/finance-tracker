package com.ibonia.finance.controller;

import com.ibonia.finance.dto.command.CreateTransactionRequest;
import com.ibonia.finance.dto.query.TransactionResponse;
import com.ibonia.finance.service.command.TransactionCommandService;
import com.ibonia.finance.service.query.TransactionQueryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/accounts/{accountId}/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionCommandService commandService;
    private final TransactionQueryService queryService;

    @PostMapping
    public ResponseEntity<TransactionResponse> create(
            @PathVariable Long accountId,
            @Valid @RequestBody CreateTransactionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(commandService.create(accountId, request));
    }

    @GetMapping
    public List<TransactionResponse> findAll(
            @PathVariable Long accountId,
            @RequestParam(required = false) String month) { // format attendu: "2026-07"
        YearMonth yearMonth = (month != null) ? YearMonth.parse(month) : null;
        return queryService.findByAccount(accountId, yearMonth);
    }
}