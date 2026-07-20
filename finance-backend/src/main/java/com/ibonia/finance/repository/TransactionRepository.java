package com.ibonia.finance.repository;

import com.ibonia.finance.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    boolean existsByAccountId(Long accountId);
    boolean existsByCategoryId(Long categoryId);
    List<Transaction> findByAccountId(Long accountId);
    List<Transaction> findByAccountIdAndTransactionDateBetween(Long accountId, LocalDate start, LocalDate end);
    List<Transaction> findByCategoryIdAndTransactionDateBetween(Long categoryId, LocalDate start, LocalDate end);
}