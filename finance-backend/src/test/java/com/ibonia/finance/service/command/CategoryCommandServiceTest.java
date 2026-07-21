package com.ibonia.finance.service.command;

import com.ibonia.finance.dto.command.CreateCategoryRequest;
import com.ibonia.finance.dto.command.UpdateCategoryLimitRequest;
import com.ibonia.finance.dto.query.CategoryResponse;
import com.ibonia.finance.entity.Category;
import com.ibonia.finance.repository.CategoryRepository;
import com.ibonia.finance.service.command.impl.CategoryCommandServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CategoryCommandServiceTest {

    @Mock
    private CategoryRepository categoryRepository;
    @InjectMocks
    private CategoryCommandServiceImpl categoryCommandService;

    @Test
    void create_shouldSaveCategoryWithLimit() {
        CreateCategoryRequest request = new CreateCategoryRequest("Food", new BigDecimal("200.00"));
        when(categoryRepository.saveAndFlush(any(Category.class))).thenAnswer(inv -> inv.getArgument(0));

        CategoryResponse result = categoryCommandService.create(request);

        assertThat(result.name()).isEqualTo("Food");
        assertThat(result.monthlyLimit()).isEqualByComparingTo("200.00");
    }

    @Test
    void create_shouldAllowNullLimit() {
        CreateCategoryRequest request = new CreateCategoryRequest("Salary", null);
        when(categoryRepository.saveAndFlush(any(Category.class))).thenAnswer(inv -> inv.getArgument(0));

        CategoryResponse result = categoryCommandService.create(request);

        assertThat(result.monthlyLimit()).isNull();
    }

    @Test
    void updateLimit_shouldThrow_whenCategoryNotFound() {
        when(categoryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class,
            () -> categoryCommandService.updateLimit(99L, new UpdateCategoryLimitRequest(new BigDecimal("50.00"))));
    }

    @Test
    void updateLimit_shouldUpdateExistingCategory() {
        Category existing = Category.builder().id(1L).name("Food").monthlyLimit(new BigDecimal("200.00")).build();
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(categoryRepository.saveAndFlush(any(Category.class))).thenAnswer(inv -> inv.getArgument(0));

        CategoryResponse result = categoryCommandService.updateLimit(1L, new UpdateCategoryLimitRequest(new BigDecimal("300.00")));

        assertThat(result.monthlyLimit()).isEqualByComparingTo("300.00");
    }
}