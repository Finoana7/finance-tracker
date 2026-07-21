package com.ibonia.finance.dto.command;

import com.ibonia.finance.entity.TransactionType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateTransactionRequest(
        @NotNull Long categoryId,
        @NotNull @DecimalMin(value = "0.0", inclusive = false) BigDecimal amount, // toujours positif
        @NotNull TransactionType type,
        @NotNull LocalDate transactionDate,
        @Size(max = 500) String note
) {}