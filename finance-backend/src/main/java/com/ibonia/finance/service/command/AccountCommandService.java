package com.ibonia.finance.service.command;

import com.ibonia.finance.dto.command.CreateAccountRequest;
import com.ibonia.finance.dto.command.UpdateAccountRequest;
import com.ibonia.finance.dto.query.AccountResponse;

public interface AccountCommandService {
    AccountResponse create(CreateAccountRequest request);
    AccountResponse update(Long id, UpdateAccountRequest request);
    void delete(Long id);
}