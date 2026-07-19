package com.ibonia.finance.service.query;

import com.ibonia.finance.dto.query.AccountResponse;
import java.util.List;

public interface AccountQueryService {
    List<AccountResponse> findAll();
    AccountResponse findById(Long id);
}