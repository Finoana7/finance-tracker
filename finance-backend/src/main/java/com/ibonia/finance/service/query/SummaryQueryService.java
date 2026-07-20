package com.ibonia.finance.service.query;

import com.ibonia.finance.dto.query.MonthlySummaryResponse;
import java.time.YearMonth;

public interface SummaryQueryService {
    MonthlySummaryResponse getMonthlySummary(Long accountId, YearMonth month);
}