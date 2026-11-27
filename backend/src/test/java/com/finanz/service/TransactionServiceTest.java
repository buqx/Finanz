package com.finanz.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.finanz.dto.TransactionRequest;
import com.finanz.entity.MovementType;
import com.finanz.entity.User;
import com.finanz.exception.ApiException;
import com.finanz.repository.TransactionRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class TransactionServiceTest {
    @Mock TransactionRepository transactions;
    @Mock CurrentUserService currentUser;
    @Mock CategoryService categories;
    @InjectMocks TransactionService service;

    private User owner;

    @BeforeEach
    void setUp() {
        owner = new User();
        owner.setId(5L);
        when(currentUser.requireUser()).thenReturn(owner);
    }

    @Test
    void updateReturnsNotFoundForMovementNotOwnedByCurrentUser() {
        when(transactions.findByIdAndUserId(41L, 5L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.update(41L, validRequest()))
            .isInstanceOfSatisfying(ApiException.class, exception -> assertThat(exception.getStatus()).isEqualTo(HttpStatus.NOT_FOUND));

        verify(transactions).findByIdAndUserId(41L, 5L);
        verifyNoInteractions(categories);
    }

    @Test
    void rejectsInvertedDateRangeBeforeQueryingRepository() {
        assertThatThrownBy(() -> service.list(LocalDate.of(2026, 2, 1), LocalDate.of(2026, 1, 31), null, null))
            .isInstanceOfSatisfying(ApiException.class, exception -> assertThat(exception.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));

        verifyNoInteractions(transactions);
    }

    @Test
    void rejectsZeroAmountEvenWhenServiceIsCalledWithoutRequestValidation() {
        TransactionRequest request = new TransactionRequest(BigDecimal.ZERO, MovementType.GASTO,
            LocalDate.of(2026, 1, 1), "invalid", null);

        assertThatThrownBy(() -> service.create(request))
            .isInstanceOfSatisfying(ApiException.class, exception -> assertThat(exception.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));

        verifyNoInteractions(transactions, categories);
    }

    private TransactionRequest validRequest() {
        return new TransactionRequest(new BigDecimal("10.00"), MovementType.GASTO,
            LocalDate.of(2026, 1, 1), "test", null);
    }
}
