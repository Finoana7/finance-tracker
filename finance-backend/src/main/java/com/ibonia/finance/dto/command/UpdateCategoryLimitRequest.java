package com.ibonia.finance.dto.command;

import jakarta.validation.constraints.DecimalMin;
import java.math.BigDecimal;

public record UpdateCategoryLimitRequest(
        @DecimalMin(value = "0.0", inclusive = true) BigDecimal monthlyLimit
) {}