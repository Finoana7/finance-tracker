package com.ibonia.finance.service.command.impl;

import com.ibonia.finance.dto.command.CreateCategoryRequest;
import com.ibonia.finance.dto.command.UpdateCategoryLimitRequest;
import com.ibonia.finance.dto.query.CategoryResponse;
import com.ibonia.finance.entity.Category;
import com.ibonia.finance.exception.CategoryHasTransactionsException;
import com.ibonia.finance.repository.CategoryRepository;
import com.ibonia.finance.repository.TransactionRepository;
import com.ibonia.finance.service.command.CategoryCommandService;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryCommandServiceImpl implements CategoryCommandService {

    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;

    @Override
    public CategoryResponse create(CreateCategoryRequest request) {
        Category category = Category.builder()
                .name(request.name())
                .monthlyLimit(request.monthlyLimit())
                .build();
        Category saved = categoryRepository.saveAndFlush(category);
        return CategoryResponse.from(saved);
    }

    @Override
    public CategoryResponse updateLimit(Long id, UpdateCategoryLimitRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Category " + id + " not found"));
        category.setMonthlyLimit(request.monthlyLimit());
        Category saved = categoryRepository.saveAndFlush(category);
        return CategoryResponse.from(saved);
    }

    @Override
    public void delete(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Category " + id + " not found"));
        if (transactionRepository.existsByCategoryId(id)) {
            throw new CategoryHasTransactionsException(category.getName());
        }
        categoryRepository.delete(category);
    }
}