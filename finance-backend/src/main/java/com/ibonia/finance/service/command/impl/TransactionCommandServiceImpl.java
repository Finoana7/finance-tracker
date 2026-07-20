package com.ibonia.finance.service.command.impl;

import com.ibonia.finance.dto.command.CreateTransactionRequest;
import com.ibonia.finance.dto.query.TransactionResponse;
import com.ibonia.finance.entity.Account;
import com.ibonia.finance.entity.Category;
import com.ibonia.finance.entity.Transaction;
import com.ibonia.finance.entity.TransactionType;
import com.ibonia.finance.exception.InsufficientBalanceException;
import com.ibonia.finance.repository.AccountRepository;
import com.ibonia.finance.repository.CategoryRepository;
import com.ibonia.finance.repository.TransactionRepository;
import com.ibonia.finance.service.command.TransactionCommandService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Transactional
public class TransactionCommandServiceImpl implements TransactionCommandService {

    private final AccountRepository accountRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;

    @Override
    public TransactionResponse create(Long accountId, CreateTransactionRequest request) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new EntityNotFoundException("Account " + accountId + " not found"));
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new EntityNotFoundException("Category " + request.categoryId() + " not found"));

        // Règle 2/3 : calcul du nouveau solde, jamais négatif
        BigDecimal newBalance = request.type() == TransactionType.INCOME
                ? account.getBalance().add(request.amount())
                : account.getBalance().subtract(request.amount());

        if (newBalance.compareTo(BigDecimal.ZERO) < 0) {
                throw new InsufficientBalanceException(account.getName(), request.amount(), account.getBalance());
        }

        // Règle 4 : dépassement de limite catégorie (avertissement seulement, jamais bloquant)
        boolean limitExceeded = false;
        if (request.type() == TransactionType.EXPENSE && category.getMonthlyLimit() != null) {
            LocalDate monthStart = request.transactionDate().withDayOfMonth(1);
            LocalDate monthEnd = request.transactionDate().withDayOfMonth(request.transactionDate().lengthOfMonth());

            BigDecimal alreadySpent = transactionRepository
                    .findByCategoryIdAndTransactionDateBetween(category.getId(), monthStart, monthEnd)
                    .stream()
                    .filter(t -> t.getType() == TransactionType.EXPENSE)
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            limitExceeded = alreadySpent.add(request.amount()).compareTo(category.getMonthlyLimit()) > 0;
        }

        account.setBalance(newBalance);
        accountRepository.saveAndFlush(account);

        Transaction transaction = Transaction.builder()
                .account(account)
                .category(category)
                .amount(request.amount())
                .type(request.type())
                .transactionDate(request.transactionDate())
                .note(request.note())
                .build();
        Transaction saved = transactionRepository.saveAndFlush(transaction);

        return TransactionResponse.from(saved, limitExceeded);
    }
}