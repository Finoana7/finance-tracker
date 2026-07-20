package com.ibonia.finance.exception;

public abstract class ResourceHasDependenciesException extends RuntimeException {
    protected ResourceHasDependenciesException(String message) {
        super(message);
    }
}