@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    boolean existsByAccountId(Long accountId);
    List<Transaction> findByAccountIdAndTransactionDateBetween(Long accountId, LocalDate start, LocalDate end);
    List<Transaction> findByCategoryIdAndTransactionDateBetween(Long categoryId, LocalDate start, LocalDate end);
}