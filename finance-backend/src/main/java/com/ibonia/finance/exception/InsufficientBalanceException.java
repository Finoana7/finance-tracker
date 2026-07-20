package com.ibonia.finance.exception;

import java.math.BigDecimal;

public class InsufficientBalanceException extends RuntimeException {
    public InsufficientBalanceException(String accountName, BigDecimal amount, BigDecimal currentBalance) {
        super("Account " + accountName + " has insufficient balance: current=" + currentBalance + ", requested expense=" + amount);
    }
}