package com.ibonia.finance.dto.query;

import java.math.BigDecimal;

public record CategorySummaryResponse(
        Long categoryId,
        String categoryName,
        BigDecimal spent,
        BigDecimal limit, // null si pas de limite
        BigDecimal percentUsed // null si pas de limite (division par zéro évitée)
) {}