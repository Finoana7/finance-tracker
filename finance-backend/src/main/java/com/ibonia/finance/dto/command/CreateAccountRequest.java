package com.ibonia.finance.dto.command;

import com.ibonia.finance.entity.AccountType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record CreateAccountRequest(
        @NotBlank String name,
        @NotNull AccountType type,
        @NotNull @DecimalMin(value = "0.0", inclusive = true) BigDecimal balance
) {}