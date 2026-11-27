package com.finanz.repository;

import com.finanz.entity.Category;
import com.finanz.entity.MovementType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByDefaultCategoryTrueOrOwnerIdOrderByNameAsc(Long ownerId);
    List<Category> findByDefaultCategoryTrueAndTypeOrOwnerIdAndTypeOrderByNameAsc(MovementType defaultType, Long ownerId, MovementType ownerType);
    Optional<Category> findByIdAndDefaultCategoryTrueOrIdAndOwnerId(Long defaultId, Long ownerId, Long ownerIdAgain);
    boolean existsByOwnerIdAndNameIgnoreCase(Long ownerId, String name);
    long countByDefaultCategoryTrue();
}
