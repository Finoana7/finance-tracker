package com.ibonia.finance.exception;

public class CategoryHasTransactionsException extends ResourceHasDependenciesException {
    public CategoryHasTransactionsException(String categoryName) {
        super("Category " + categoryName + " has existing transactions and cannot be deleted");
    }
}