package com.ibonia.finance.service.query.impl;

import com.ibonia.finance.dto.query.CategorySummaryResponse;
import com.ibonia.finance.dto.query.MonthlySummaryResponse;
import com.ibonia.finance.entity.Transaction;
import com.ibonia.finance.entity.TransactionType;
import com.ibonia.finance.repository.TransactionRepository;
import com.ibonia.finance.service.query.SummaryQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SummaryQueryServiceImpl implements SummaryQueryService {

    private final TransactionRepository transactionRepository;

    @Override
    public MonthlySummaryResponse getMonthlySummary(Long accountId, YearMonth month) {
        List<Transaction> transactions = transactionRepository.findByAccountIdAndTransactionDateBetween(
                accountId, month.atDay(1), month.atEndOfMonth());

        BigDecimal totalIncome = sumByType(transactions, TransactionType.INCOME);
        BigDecimal totalExpense = sumByType(transactions, TransactionType.EXPENSE);
        BigDecimal netBalance = totalIncome.subtract(totalExpense);

        List<CategorySummaryResponse> breakdown = transactions.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE)
                .collect(Collectors.groupingBy(t -> t.getCategory().getId()))
                .entrySet().stream()
                .map(entry -> {
                    List<Transaction> categoryTx = entry.getValue();
                    var category = categoryTx.get(0).getCategory();
                    BigDecimal spent = categoryTx.stream()
                            .map(Transaction::getAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    BigDecimal limit = category.getMonthlyLimit();
                    BigDecimal percentUsed = (limit != null && limit.compareTo(BigDecimal.ZERO) > 0)
                            ? spent.divide(limit, 4, RoundingMode.HALF_UP).multiply(new BigDecimal("100"))
                            : null;
                    return new CategorySummaryResponse(category.getId(), category.getName(), spent, limit, percentUsed);
                })
                .toList();

        return new MonthlySummaryResponse(accountId, month, totalIncome, totalExpense, netBalance, breakdown);
    }

    private BigDecimal sumByType(List<Transaction> transactions, TransactionType type) {
        return transactions.stream()
                .filter(t -> t.getType() == type)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}