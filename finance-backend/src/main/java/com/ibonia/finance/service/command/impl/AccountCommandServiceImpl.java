package com.ibonia.finance.service.command.impl;

import com.ibonia.finance.dto.command.CreateAccountRequest;
import com.ibonia.finance.dto.command.UpdateAccountRequest;
import com.ibonia.finance.dto.query.AccountResponse;
import com.ibonia.finance.entity.Account;
import com.ibonia.finance.exception.AccountHasTransactionsException;
import com.ibonia.finance.repository.AccountRepository;
import com.ibonia.finance.repository.TransactionRepository;
import com.ibonia.finance.service.command.AccountCommandService;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class AccountCommandServiceImpl implements AccountCommandService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    @Override
    public AccountResponse create(CreateAccountRequest request) {
        Account account = Account.builder()
                .name(request.name())
                .type(request.type())
                .balance(request.balance())
                .build();
        return AccountResponse.from(accountRepository.save(account));
    }

    @Override
    public AccountResponse update(Long id, UpdateAccountRequest request) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Account " + id + " not found"));
        account.setName(request.name());
        account.setType(request.type());
        Account saved = accountRepository.saveAndFlush(account);
        return AccountResponse.from(saved);
    }

    @Override
    public void delete(Long id) {
        Account account = accountRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Account " + id + " not found"));

        if (transactionRepository.existsByAccountId(id)) {
            throw new AccountHasTransactionsException(account.getName());
        }
        accountRepository.deleteById(id);
    }
}