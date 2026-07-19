package com.ibonia.finance.exception;

public class AccountHasTransactionsException extends RuntimeException {
    public AccountHasTransactionsException(Long accountId) {
        super("Account " + accountId + " has existing transactions and cannot be deleted");
    }
}