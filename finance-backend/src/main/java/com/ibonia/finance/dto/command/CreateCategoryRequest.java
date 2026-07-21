package com.ibonia.finance.dto.command;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public record CreateCategoryRequest(
        @NotBlank String name,
        @DecimalMin(value = "0.0", inclusive = true) BigDecimal monthlyLimit
) {}