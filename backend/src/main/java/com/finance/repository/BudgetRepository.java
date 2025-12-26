package com.finance.repository;

import com.finance.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByUserId(Long userId);
    List<Budget> findByUserIdAndMonthYear(Long userId, String monthYear);

    Optional<Budget> findByUserIdAndCategoryAndMonthYear(Long userId, String category, String monthYear);

    @Query("SELECT SUM(b.amount) FROM Budget b WHERE b.user.id = :userId AND b.monthYear = :monthYear")
    BigDecimal findTotalBudgetByUserAndMonth(@Param("userId") Long userId,
                                             @Param("monthYear") String monthYear);

    boolean existsByUserIdAndCategoryAndMonthYear(Long userId, String category, String monthYear);
}