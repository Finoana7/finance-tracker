package com.ibonia.finance.exception;

public class AccountHasTransactionsException extends ResourceHasDependenciesException {
    public AccountHasTransactionsException(Long accountId) {
        super("Account " + accountId + " has existing transactions and cannot be deleted");
    }
}