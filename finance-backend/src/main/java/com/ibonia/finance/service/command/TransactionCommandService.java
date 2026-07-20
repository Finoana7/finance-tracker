package com.ibonia.finance.service.command;

import com.ibonia.finance.dto.command.CreateTransactionRequest;
import com.ibonia.finance.dto.query.TransactionResponse;

public interface TransactionCommandService {
    TransactionResponse create(Long accountId, CreateTransactionRequest request);
}