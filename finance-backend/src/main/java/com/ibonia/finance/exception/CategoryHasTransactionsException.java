package com.ibonia.finance.exception;

public class CategoryHasTransactionsException extends ResourceHasDependenciesException {
    public CategoryHasTransactionsException(Long categoryId) {
        super("Category " + categoryId + " has existing transactions and cannot be deleted");
    }
}