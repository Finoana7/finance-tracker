package com.ibonia.finance.service.query;

import com.ibonia.finance.dto.query.TransactionResponse;
import java.time.YearMonth;
import java.util.List;

public interface TransactionQueryService {
    List<TransactionResponse> findByAccount(Long accountId, YearMonth month);
}