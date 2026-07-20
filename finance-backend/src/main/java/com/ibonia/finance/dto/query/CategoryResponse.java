package com.ibonia.finance.dto.query;

import com.ibonia.finance.entity.Category;
import java.math.BigDecimal;
import java.time.Instant;

public record CategoryResponse(
        Long id,
        String name,
        BigDecimal monthlyLimit,
        Instant createdAt,
        Instant updatedAt
) {
    public static CategoryResponse from(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getMonthlyLimit(),
                category.getCreatedAt(),
                category.getUpdatedAt()
        );
    }
}