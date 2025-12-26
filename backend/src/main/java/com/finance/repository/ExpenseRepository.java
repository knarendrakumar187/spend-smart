package com.finance.repository;

import com.finance.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByUserIdOrderByExpenseDateDesc(Long userId);

    List<Expense> findByUserIdAndExpenseDateBetweenOrderByExpenseDateDesc(
            Long userId, LocalDate startDate, LocalDate endDate);

    @Query("SELECT e.category, SUM(e.amount) FROM Expense e WHERE e.user.id = :userId " +
            "AND e.expenseDate BETWEEN :startDate AND :endDate GROUP BY e.category")
    List<Object[]> findCategoryWiseExpenses(@Param("userId") Long userId,
                                            @Param("startDate") LocalDate startDate,
                                            @Param("endDate") LocalDate endDate);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.user.id = :userId " +
            "AND e.expenseDate BETWEEN :startDate AND :endDate")
    BigDecimal findTotalExpensesByUserAndDateRange(@Param("userId") Long userId,
                                                   @Param("startDate") LocalDate startDate,
                                                   @Param("endDate") LocalDate endDate);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.user.id = :userId " +
            "AND e.category = :category AND e.expenseDate BETWEEN :startDate AND :endDate")
    BigDecimal findTotalByCategoryAndDateRange(@Param("userId") Long userId,
                                               @Param("category") String category,
                                               @Param("startDate") LocalDate startDate,
                                               @Param("endDate") LocalDate endDate);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.user.id = :userId " +
            "AND e.category = :category AND TO_CHAR(e.expenseDate, 'YYYY-MM') = :monthYear")
    BigDecimal findTotalByUserAndCategoryAndMonth(@Param("userId") Long userId,
                                                  @Param("category") String category,
                                                  @Param("monthYear") String monthYear);

    @Query("SELECT e.category, SUM(e.amount) FROM Expense e WHERE e.user.id = :userId " +
            "AND TO_CHAR(e.expenseDate, 'YYYY-MM') = :monthYear GROUP BY e.category")
    List<Object[]> findCategoryTotalsByUserAndMonth(@Param("userId") Long userId,
                                                    @Param("monthYear") String monthYear);

    @Query("SELECT SUM(e.amount), COUNT(e) FROM Expense e WHERE e.user.id = :userId " +
            "AND TO_CHAR(e.expenseDate, 'YYYY-MM') = :monthYear")
    List<Object[]> findMonthlyExpenseSummary(@Param("userId") Long userId,
                                             @Param("monthYear") String monthYear);

    @Query("SELECT e.category, SUM(e.amount) FROM Expense e WHERE e.user.id = :userId " +
            "AND TO_CHAR(e.expenseDate, 'YYYY-MM') = :monthYear GROUP BY e.category ORDER BY SUM(e.amount) DESC")
    List<Object[]> findCategoryBreakdown(@Param("userId") Long userId,
                                         @Param("monthYear") String monthYear);

    @Query(value = "SELECT TO_CHAR(expense_date, 'YYYY-MM') as month, SUM(amount) FROM expenses " +
            "WHERE user_id = :userId AND expense_date >= CURRENT_DATE - CAST(:months || ' month' AS INTERVAL) " +
            "GROUP BY TO_CHAR(expense_date, 'YYYY-MM') ORDER BY month DESC", nativeQuery = true)
    List<Object[]> findMonthlyTrends(@Param("userId") Long userId, @Param("months") int months);
}