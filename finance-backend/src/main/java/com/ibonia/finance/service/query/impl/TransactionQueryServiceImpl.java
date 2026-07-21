package com.ibonia.finance.service.query.impl;

import com.ibonia.finance.dto.query.TransactionResponse;
import com.ibonia.finance.entity.Transaction;
import com.ibonia.finance.repository.TransactionRepository;
import com.ibonia.finance.service.query.TransactionQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.YearMonth;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionQueryServiceImpl implements TransactionQueryService {

    private final TransactionRepository transactionRepository;

    @Override
    public List<TransactionResponse> findByAccount(Long accountId, YearMonth month) {
        List<Transaction> transactions = (month != null)
                ? transactionRepository.findByAccountIdAndTransactionDateBetween(
                        accountId, month.atDay(1), month.atEndOfMonth())
                : transactionRepository.findByAccountId(accountId);

        return transactions.stream()
                .map(t -> TransactionResponse.from(t, false))
                .toList();
    }
}