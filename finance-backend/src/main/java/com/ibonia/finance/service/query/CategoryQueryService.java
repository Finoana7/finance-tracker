package com.ibonia.finance.service.query;

import com.ibonia.finance.dto.query.CategoryResponse;
import java.util.List;

public interface CategoryQueryService {
    List<CategoryResponse> findAll();
    CategoryResponse findById(Long id);
}