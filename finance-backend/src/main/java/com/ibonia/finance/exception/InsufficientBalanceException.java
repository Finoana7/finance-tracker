package com.ibonia.finance.exception;

import java.math.BigDecimal;

public class InsufficientBalanceException extends RuntimeException {
    public InsufficientBalanceException(Long accountId, BigDecimal amount, BigDecimal currentBalance) {
        super("Account " + accountId + " has insufficient balance: current=" + currentBalance + ", requested expense=" + amount);
    }
}