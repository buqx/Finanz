package com.finanz.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.Instant;

@Entity
@Table(name = "users", uniqueConstraints = @UniqueConstraint(name = "uk_user_email", columnNames = "email"))
@Getter
@Setter
@NoArgsConstructor
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank @Column(nullable = false, length = 100)
    private String name;

    @Email @NotBlank @Column(nullable = false, length = 180)
    private String email;

    @NotBlank @Column(nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private UserRole role = UserRole.USER;

    @Column(nullable = false, length = 3)
    private String currency = "COP";

    @Column(nullable = false)
    private boolean compactView;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();
}
