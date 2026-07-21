package com.ibonia.finance.service.query.impl;

import com.ibonia.finance.dto.query.AccountResponse;
import com.ibonia.finance.entity.Account;
import com.ibonia.finance.repository.AccountRepository;
import com.ibonia.finance.service.query.AccountQueryService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountQueryServiceImpl implements AccountQueryService {

    private final AccountRepository accountRepository;

    @Override
    public List<AccountResponse> findAll() {
        return accountRepository.findAll().stream().map(AccountResponse::from).toList();
    }

    @Override
    public AccountResponse findById(Long id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Account " + id + " not found"));
        return AccountResponse.from(account);
    }
}