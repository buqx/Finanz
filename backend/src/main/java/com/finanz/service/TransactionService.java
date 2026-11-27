package com.finanz.service;

import com.finanz.dto.TransactionRequest;
import com.finanz.dto.TransactionResponse;
import com.finanz.entity.Category;
import com.finanz.entity.Transaction;
import com.finanz.entity.User;
import com.finanz.exception.ApiException;
import com.finanz.repository.TransactionRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TransactionService {
    private final TransactionRepository transactions;
    private final CurrentUserService currentUser;
    private final CategoryService categoryService;

    public TransactionService(TransactionRepository transactions, CurrentUserService currentUser, CategoryService categoryService) {
        this.transactions = transactions;
        this.currentUser = currentUser;
        this.categoryService = categoryService;
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> list(LocalDate from, LocalDate to, com.finanz.entity.MovementType type, Long categoryId) {
        Long userId = currentUser.requireUser().getId();
        if (from != null && to != null && from.isAfter(to)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La fecha inicial debe ser anterior o igual a la fecha final");
        }
        List<Transaction> results = from == null && to == null
            ? transactions.findByUserIdOrderByTransactionDateDesc(userId)
            : transactions.findByUserIdAndTransactionDateBetweenOrderByTransactionDateDesc(userId,
                from == null ? LocalDate.of(1900, 1, 1) : from, to == null ? LocalDate.of(9999, 12, 31) : to);
        return results.stream().filter(item -> type == null || item.getType() == type)
            .filter(item -> categoryId == null || item.getCategory() != null && item.getCategory().getId().equals(categoryId))
            .map(this::response).toList();
    }

    @Transactional
    public TransactionResponse create(TransactionRequest request) {
        User user = currentUser.requireUser();
        Transaction transaction = new Transaction();
        apply(transaction, request, user);
        return response(transactions.save(transaction));
    }

    @Transactional
    public TransactionResponse update(Long id, TransactionRequest request) {
        User user = currentUser.requireUser();
        Transaction transaction = transactions.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Movimiento no encontrado"));
        apply(transaction, request, user);
        return response(transactions.save(transaction));
    }

    @Transactional
    public void delete(Long id) {
        User user = currentUser.requireUser();
        Transaction transaction = transactions.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Movimiento no encontrado"));
        transactions.delete(transaction);
    }

    private void apply(Transaction transaction, TransactionRequest request, User user) {
        if (request.amount().signum() <= 0) throw new ApiException(HttpStatus.BAD_REQUEST, "El monto debe ser mayor que cero");
        transaction.setAmount(request.amount());
        transaction.setType(request.type());
        transaction.setTransactionDate(request.transactionDate());
        transaction.setDescription(request.description());
        transaction.setUser(user);
        Category category = request.categoryId() == null ? null
            : categoryService.requireUsable(request.categoryId(), user.getId(), request.type());
        transaction.setCategory(category);
    }

    private TransactionResponse response(Transaction transaction) {
        Category category = transaction.getCategory();
        return new TransactionResponse(transaction.getId(), transaction.getAmount(), transaction.getType(),
            transaction.getTransactionDate(), transaction.getDescription(), category == null ? null : category.getId(),
            category == null ? null : category.getName());
    }
}
