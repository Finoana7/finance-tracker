package com.ibonia.finance.service.command;

import com.ibonia.finance.dto.command.CreateTransactionRequest;
import com.ibonia.finance.dto.query.TransactionResponse;
import com.ibonia.finance.entity.*;
import com.ibonia.finance.exception.InsufficientBalanceException;
import com.ibonia.finance.repository.AccountRepository;
import com.ibonia.finance.repository.CategoryRepository;
import com.ibonia.finance.repository.TransactionRepository;
import com.ibonia.finance.service.command.impl.TransactionCommandServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TransactionCommandServiceTest {

    @Mock private AccountRepository accountRepository;
    @Mock private CategoryRepository categoryRepository;
    @Mock private TransactionRepository transactionRepository;
    @InjectMocks private TransactionCommandServiceImpl transactionCommandService;

    private Account accountWithBalance(BigDecimal balance) {
        return Account.builder().id(1L).name("Compte").type(AccountType.CHECKING).balance(balance).build();
    }

    private Category categoryWithLimit(BigDecimal limit) {
        return Category.builder().id(1L).name("Food").monthlyLimit(limit).build();
    }

    @Test
    void create_shouldThrow_whenExpenseWouldMakeBalanceNegative() {
        Account account = accountWithBalance(new BigDecimal("50.00"));
        Category category = categoryWithLimit(null);
        when(accountRepository.findById(1L)).thenReturn(Optional.of(account));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));

        CreateTransactionRequest request = new CreateTransactionRequest(
                1L, new BigDecimal("100.00"), TransactionType.EXPENSE, LocalDate.now(), null);

        assertThrows(InsufficientBalanceException.class,
                () -> transactionCommandService.create(1L, request));
    }

    @Test
    void create_shouldAllow_whenBalanceReachesExactlyZero() {
        Account account = accountWithBalance(new BigDecimal("50.00"));
        Category category = categoryWithLimit(null);
        when(accountRepository.findById(1L)).thenReturn(Optional.of(account));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(accountRepository.saveAndFlush(any(Account.class))).thenAnswer(inv -> inv.getArgument(0));
        when(transactionRepository.saveAndFlush(any(Transaction.class))).thenAnswer(inv -> {
            Transaction t = inv.getArgument(0);
            t.setId(1L);
            return t;
        });

        CreateTransactionRequest request = new CreateTransactionRequest(
                1L, new BigDecimal("50.00"), TransactionType.EXPENSE, LocalDate.now(), null);

        TransactionResponse result = transactionCommandService.create(1L, request);

        assertThat(result.accountBalanceAfter()).isEqualByComparingTo(BigDecimal.ZERO);
    }

    @Test
    void create_shouldIncreaseBalance_onIncome() {
        Account account = accountWithBalance(new BigDecimal("100.00"));
        Category category = categoryWithLimit(null);
        when(accountRepository.findById(1L)).thenReturn(Optional.of(account));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(accountRepository.saveAndFlush(any(Account.class))).thenAnswer(inv -> inv.getArgument(0));
        when(transactionRepository.saveAndFlush(any(Transaction.class))).thenAnswer(inv -> {
            Transaction t = inv.getArgument(0);
            t.setId(1L);
            return t;
        });

        CreateTransactionRequest request = new CreateTransactionRequest(
                1L, new BigDecimal("30.00"), TransactionType.INCOME, LocalDate.now(), null);

        TransactionResponse result = transactionCommandService.create(1L, request);

        assertThat(result.accountBalanceAfter()).isEqualByComparingTo("130.00");
    }

    @Test
    void create_shouldFlagWarning_whenCategoryLimitExceeded() {
        Account account = accountWithBalance(new BigDecimal("1000.00"));
        Category category = categoryWithLimit(new BigDecimal("200.00"));
        LocalDate date = LocalDate.of(2026, 7, 15);

        Transaction existingExpense = Transaction.builder()
                .id(1L).account(account).category(category)
                .amount(new BigDecimal("180.00")).type(TransactionType.EXPENSE)
                .transactionDate(LocalDate.of(2026, 7, 5)).build();

        when(accountRepository.findById(1L)).thenReturn(Optional.of(account));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(transactionRepository.findByCategoryIdAndTransactionDateBetween(1L, date.withDayOfMonth(1), date.withDayOfMonth(31)))
                .thenReturn(List.of(existingExpense));
        when(accountRepository.saveAndFlush(any(Account.class))).thenAnswer(inv -> inv.getArgument(0));
        when(transactionRepository.saveAndFlush(any(Transaction.class))).thenAnswer(inv -> {
            Transaction t = inv.getArgument(0);
            t.setId(2L);
            return t;
        });

        CreateTransactionRequest request = new CreateTransactionRequest(
                1L, new BigDecimal("50.00"), TransactionType.EXPENSE, date, null);

        TransactionResponse result = transactionCommandService.create(1L, request);

        assertThat(result.categoryLimitExceeded()).isTrue(); // 180 + 50 = 230 > 200
    }

    @Test
    void create_shouldNotFlagWarning_whenNoLimitSet() {
        Account account = accountWithBalance(new BigDecimal("1000.00"));
        Category category = categoryWithLimit(null); // pas de limite
        when(accountRepository.findById(1L)).thenReturn(Optional.of(account));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(accountRepository.saveAndFlush(any(Account.class))).thenAnswer(inv -> inv.getArgument(0));
        when(transactionRepository.saveAndFlush(any(Transaction.class))).thenAnswer(inv -> {
            Transaction t = inv.getArgument(0);
            t.setId(1L);
            return t;
        });

        CreateTransactionRequest request = new CreateTransactionRequest(
                1L, new BigDecimal("500.00"), TransactionType.EXPENSE, LocalDate.now(), null);

        TransactionResponse result = transactionCommandService.create(1L, request);

        assertThat(result.categoryLimitExceeded()).isFalse();
    }

    @Test
    void create_shouldThrow_whenAccountNotFound() {
        when(accountRepository.findById(99L)).thenReturn(Optional.empty());

        CreateTransactionRequest request = new CreateTransactionRequest(
                1L, new BigDecimal("10.00"), TransactionType.EXPENSE, LocalDate.now(), null);

        assertThrows(EntityNotFoundException.class,
                () -> transactionCommandService.create(99L, request));
    }
}