package com.ibonia.finance.service.query;

import com.ibonia.finance.dto.query.MonthlySummaryResponse;
import com.ibonia.finance.entity.*;
import com.ibonia.finance.repository.TransactionRepository;
import com.ibonia.finance.service.query.impl.SummaryQueryServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SummaryQueryServiceTest {

    @Mock private TransactionRepository transactionRepository;
    @InjectMocks private SummaryQueryServiceImpl summaryQueryService;

    @Test
    void getMonthlySummary_shouldComputeIncomeExpenseAndBreakdown() {
        Account account = Account.builder().id(1L).name("Compte").type(AccountType.CHECKING).balance(new BigDecimal("500")).build();
        Category food = Category.builder().id(1L).name("Food").monthlyLimit(new BigDecimal("200")).build();
        Category salary = Category.builder().id(2L).name("Salaire").monthlyLimit(null).build();
        YearMonth month = YearMonth.of(2026, 7);

        List<Transaction> transactions = List.of(
            Transaction.builder().id(1L).account(account).category(salary)
                .amount(new BigDecimal("1000")).type(TransactionType.INCOME).transactionDate(LocalDate.of(2026,7,1)).build(),
            Transaction.builder().id(2L).account(account).category(food)
                .amount(new BigDecimal("80")).type(TransactionType.EXPENSE).transactionDate(LocalDate.of(2026,7,5)).build(),
            Transaction.builder().id(3L).account(account).category(food)
                .amount(new BigDecimal("50")).type(TransactionType.EXPENSE).transactionDate(LocalDate.of(2026,7,10)).build()
        );

        when(transactionRepository.findByAccountIdAndTransactionDateBetween(1L, month.atDay(1), month.atEndOfMonth()))
                .thenReturn(transactions);

        MonthlySummaryResponse result = summaryQueryService.getMonthlySummary(1L, month);

        assertThat(result.totalIncome()).isEqualByComparingTo("1000");
        assertThat(result.totalExpense()).isEqualByComparingTo("130"); // 80 + 50
        assertThat(result.netBalance()).isEqualByComparingTo("870");
        assertThat(result.categorySummary()).hasSize(1); // seul Food a des dépenses
        assertThat(result.categorySummary().get(0).spent()).isEqualByComparingTo("130");
        assertThat(result.categorySummary().get(0).percentUsed()).isEqualByComparingTo("65.0000"); // 130/200*100
    }

    @Test
    void getMonthlySummary_shouldReturnZeros_whenNoTransactions() {
        when(transactionRepository.findByAccountIdAndTransactionDateBetween(1L, YearMonth.of(2026,7).atDay(1), YearMonth.of(2026,7).atEndOfMonth()))
                .thenReturn(List.of());

        MonthlySummaryResponse result = summaryQueryService.getMonthlySummary(1L, YearMonth.of(2026, 7));

        assertThat(result.totalIncome()).isEqualByComparingTo(BigDecimal.ZERO);
        assertThat(result.categorySummary()).isEmpty();
    }
}