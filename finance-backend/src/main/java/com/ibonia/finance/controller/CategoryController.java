package com.ibonia.finance.controller;

import com.ibonia.finance.dto.command.CreateCategoryRequest;
import com.ibonia.finance.dto.command.UpdateCategoryLimitRequest;
import com.ibonia.finance.dto.query.CategoryResponse;
import com.ibonia.finance.service.command.CategoryCommandService;
import com.ibonia.finance.service.query.CategoryQueryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryCommandService commandService;
    private final CategoryQueryService queryService;

    @PostMapping
    public ResponseEntity<CategoryResponse> create(@Valid @RequestBody CreateCategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(commandService.create(request));
    }

    @GetMapping
    public List<CategoryResponse> findAll() {
        return queryService.findAll();
    }

    @GetMapping("/{id}")
    public CategoryResponse findById(@PathVariable Long id) {
        return queryService.findById(id);
    }

    @PutMapping("/{id}")
    public CategoryResponse updateLimit(@PathVariable Long id, @Valid @RequestBody UpdateCategoryLimitRequest request) {
        return commandService.updateLimit(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        commandService.delete(id);
        return ResponseEntity.noContent().build();
    }

}