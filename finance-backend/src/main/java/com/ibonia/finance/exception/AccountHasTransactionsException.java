package com.ibonia.finance.exception;

public class AccountHasTransactionsException extends ResourceHasDependenciesException {
    public AccountHasTransactionsException(String accountName) {
        super("Account " + accountName + " has existing transactions and cannot be deleted");
    }
}