package com.ibonia.finance.service.query.impl;

import com.ibonia.finance.dto.query.CategoryResponse;
import com.ibonia.finance.entity.Category;
import com.ibonia.finance.repository.CategoryRepository;
import com.ibonia.finance.service.query.CategoryQueryService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryQueryServiceImpl implements CategoryQueryService {

    private final CategoryRepository categoryRepository;

    @Override
    public List<CategoryResponse> findAll() {
        return categoryRepository.findAll().stream().map(CategoryResponse::from).toList();
    }

    @Override
    public CategoryResponse findById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Category " + id + " not found"));
        return CategoryResponse.from(category);
    }
}