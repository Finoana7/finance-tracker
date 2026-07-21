package com.ibonia.finance.dto.query;

import com.ibonia.finance.entity.Transaction;
import com.ibonia.finance.entity.TransactionType;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record TransactionResponse(
        Long id,
        Long accountId,
        Long categoryId,
        String categoryName,
        BigDecimal amount,
        TransactionType type,
        LocalDate transactionDate,
        String note,
        Instant createdAt,
        boolean categoryLimitExceeded, // pertinent seulement juste après un POST, toujours false en listing
        BigDecimal accountBalanceAfter
) {
    public static TransactionResponse from(Transaction tx, boolean categoryLimitExceeded) {
        return new TransactionResponse(
                tx.getId(), tx.getAccount().getId(), tx.getCategory().getId(), tx.getCategory().getName(),
                tx.getAmount(), tx.getType(), tx.getTransactionDate(), tx.getNote(), tx.getCreatedAt(),
                categoryLimitExceeded, tx.getAccount().getBalance()
        );
    }
}