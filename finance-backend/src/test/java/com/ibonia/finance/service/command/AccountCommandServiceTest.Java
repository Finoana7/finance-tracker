package com.ibonia.finance.service.command;

import com.ibonia.finance.dto.command.CreateAccountRequest;
import com.ibonia.finance.dto.query.AccountResponse;
import com.ibonia.finance.entity.Account;
import com.ibonia.finance.entity.AccountType;
import com.ibonia.finance.exception.AccountHasTransactionsException;
import com.ibonia.finance.repository.AccountRepository;
import com.ibonia.finance.repository.TransactionRepository;
import com.ibonia.finance.service.command.impl.AccountCommandServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;
import jakarta.persistence.EntityNotFoundException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AccountCommandServiceTest {

    @Mock
    private AccountRepository accountRepository;
    @Mock
    private TransactionRepository transactionRepository;
    @InjectMocks
    private AccountCommandServiceImpl accountCommandService;

    @Test
    void create_shouldSaveAccountWithGivenBalance() {
        CreateAccountRequest request = new CreateAccountRequest("Livret A", AccountType.SAVINGS, new BigDecimal("100.00"));

        when(accountRepository.save(any(Account.class))).thenAnswer(inv -> {
            Account saved = inv.getArgument(0);
            saved.setId(1L); // simule l'ID généré par la DB
            return saved;
        });

        AccountResponse result = accountCommandService.create(request);

        assertThat(result.balance()).isEqualByComparingTo(new BigDecimal("100.00"));
        assertThat(result.name()).isEqualTo("Livret A");
    }

    @Test
    void update_shouldModifyNameAndType() {
        Account existing = Account.builder()
                .id(1L).name("Ancien nom").type(AccountType.CHECKING).balance(new BigDecimal("100.00")).build();
        when(accountRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(accountRepository.saveAndFlush(any(Account.class))).thenAnswer(inv -> inv.getArgument(0));

        AccountResponse result = accountCommandService.update(1L,
                new UpdateAccountRequest("Nouveau nom", AccountType.SAVINGS));

        assertThat(result.name()).isEqualTo("Nouveau nom");
        assertThat(result.type()).isEqualTo(AccountType.SAVINGS);
        assertThat(result.balance()).isEqualByComparingTo("100.00");
    }
    
    @Test
    void update_shouldThrow_whenAccountNotFound() {
        when(accountRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class,
            () -> accountCommandService.update(99L, new UpdateAccountRequest("X", AccountType.CASH)));
    }

    @Test
    void delete_shouldThrow_whenAccountHasTransactions() {
        when(transactionRepository.existsByAccountId(1L)).thenReturn(true);

        assertThrows(AccountHasTransactionsException.class,
            () -> accountCommandService.delete(1L));

        verify(accountRepository, never()).deleteById(anyLong());
    }

    @Test
    void delete_shouldSucceed_whenNoTransactions() {
        when(transactionRepository.existsByAccountId(1L)).thenReturn(false);

        accountCommandService.delete(1L);

        verify(accountRepository).deleteById(1L);
    }
}