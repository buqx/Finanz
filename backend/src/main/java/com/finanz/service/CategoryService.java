package com.finanz.service;

import com.finanz.dto.CategoryRequest;
import com.finanz.dto.CategoryResponse;
import com.finanz.entity.Category;
import com.finanz.entity.MovementType;
import com.finanz.entity.User;
import com.finanz.exception.ApiException;
import com.finanz.repository.BudgetRepository;
import com.finanz.repository.CategoryRepository;
import com.finanz.repository.TransactionRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {
    private final CategoryRepository categories;
    private final TransactionRepository transactions;
    private final BudgetRepository budgets;
    private final CurrentUserService currentUser;

    public CategoryService(CategoryRepository categories, TransactionRepository transactions,
            BudgetRepository budgets, CurrentUserService currentUser) {
        this.categories = categories;
        this.transactions = transactions;
        this.budgets = budgets;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> list(MovementType type) {
        Long userId = currentUser.requireUser().getId();
        List<Category> results = type == null
            ? categories.findByDefaultCategoryTrueOrOwnerIdOrderByNameAsc(userId)
            : categories.findByDefaultCategoryTrueAndTypeOrOwnerIdAndTypeOrderByNameAsc(type, userId, type);
        return results.stream().map(this::response).toList();
    }

    @Transactional
    public CategoryResponse createPersonal(CategoryRequest request) {
        User owner = currentUser.requireUser();
        String name = request.name().trim();
        if (categories.existsByOwnerIdAndNameIgnoreCase(owner.getId(), name)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ya tienes una categoría con ese nombre");
        }
        Category category = new Category();
        category.setName(name);
        category.setType(request.type());
        category.setOwner(owner);
        category.setDefaultCategory(false);
        return response(categories.save(category));
    }

    @Transactional
    public CategoryResponse createDefault(CategoryRequest request) {
        String name = request.name().trim();
        boolean duplicate = categories.findAll().stream()
            .anyMatch(item -> item.isDefaultCategory() && item.getName().equalsIgnoreCase(name));
        if (duplicate) {
            throw new ApiException(HttpStatus.CONFLICT, "Ya existe una categoría base con ese nombre");
        }
        Category category = new Category();
        category.setName(name);
        category.setType(request.type());
        category.setDefaultCategory(true);
        return response(categories.save(category));
    }

    @Transactional
    public CategoryResponse updatePersonal(Long id, CategoryRequest request) {
        Category category = categories.findById(id).orElseThrow(() -> notFound("Categoría no encontrada"));
        User owner = currentUser.requireUser();
        if (category.isDefaultCategory() || category.getOwner() == null || !category.getOwner().getId().equals(owner.getId())) {
            throw notFound("Categoría no encontrada");
        }
        String name = request.name().trim();
        if (!category.getName().equalsIgnoreCase(name) && categories.existsByOwnerIdAndNameIgnoreCase(owner.getId(), name)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ya tienes una categoría con ese nombre");
        }
        category.setName(name);
        category.setType(request.type());
        return response(categories.save(category));
    }

    @Transactional
    public void deletePersonal(Long id) {
        Category category = categories.findById(id).orElseThrow(() -> notFound("Categoría no encontrada"));
        User owner = currentUser.requireUser();
        if (category.isDefaultCategory() || category.getOwner() == null || !category.getOwner().getId().equals(owner.getId())) {
            throw notFound("Categoría no encontrada");
        }
        ensureUnused(id);
        categories.delete(category);
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listDefault() {
        return categories.findAll().stream().filter(Category::isDefaultCategory).map(this::response).toList();
    }

    @Transactional
    public CategoryResponse updateDefault(Long id, CategoryRequest request) {
        Category category = categories.findById(id).orElseThrow(() -> notFound("Categoría base no encontrada"));
        if (!category.isDefaultCategory()) throw notFound("Categoría base no encontrada");
        String name = request.name().trim();
        boolean duplicate = categories.findAll().stream()
            .anyMatch(item -> item.isDefaultCategory() && !item.getId().equals(id) && item.getName().equalsIgnoreCase(name));
        if (duplicate) {
            throw new ApiException(HttpStatus.CONFLICT, "Ya existe una categoría base con ese nombre");
        }
        category.setName(name);
        category.setType(request.type());
        return response(categories.save(category));
    }

    @Transactional
    public void deleteDefault(Long id) {
        Category category = categories.findById(id).orElseThrow(() -> notFound("Categoría base no encontrada"));
        if (!category.isDefaultCategory()) throw notFound("Categoría base no encontrada");
        ensureUnused(id);
        categories.delete(category);
    }

    private void ensureUnused(Long categoryId) {
        if (transactions.existsByCategoryId(categoryId) || budgets.existsByCategoryId(categoryId)) {
            throw new ApiException(HttpStatus.CONFLICT, "No se puede eliminar la categoría porque está asociada a movimientos o presupuestos");
        }
    }

    @Transactional(readOnly = true)
    public Category requireUsable(Long categoryId, Long userId, MovementType type) {
        Category category = categories.findById(categoryId).orElseThrow(() -> notFound("Categoría no encontrada"));
        boolean permitted = category.isDefaultCategory() || category.getOwner() != null && category.getOwner().getId().equals(userId);
        if (!permitted || category.getType() != type) throw notFound("Categoría no encontrada");
        return category;
    }

    private CategoryResponse response(Category category) {
        return new CategoryResponse(category.getId(), category.getName(), category.getType(), category.isDefaultCategory());
    }

    private ApiException notFound(String message) {
        return new ApiException(HttpStatus.NOT_FOUND, message);
    }
}
