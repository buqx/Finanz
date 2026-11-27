package com.finanz.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "categories", uniqueConstraints = @UniqueConstraint(name = "uk_category_owner_name", columnNames = {"user_id", "name"}), indexes = @Index(name = "idx_category_owner", columnList = "user_id"))
@Getter
@Setter
@NoArgsConstructor
public class Category {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank @Column(nullable = false, length = 80)
    private String name;

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 10)
    private MovementType type;

    @Column(name = "es_default", nullable = false)
    private boolean defaultCategory;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User owner;
}
