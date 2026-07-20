package com.ibonia.finance.service.command;

import com.ibonia.finance.dto.command.CreateCategoryRequest;
import com.ibonia.finance.dto.command.UpdateCategoryLimitRequest;
import com.ibonia.finance.dto.query.CategoryResponse;

public interface CategoryCommandService {
    CategoryResponse create(CreateCategoryRequest request);
    CategoryResponse updateLimit(Long id, UpdateCategoryLimitRequest request);
    void delete(Long id);
}