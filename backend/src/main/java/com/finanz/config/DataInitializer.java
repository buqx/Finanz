package com.finanz.config;

import com.finanz.entity.Category;
import com.finanz.entity.MovementType;
import com.finanz.entity.User;
import com.finanz.entity.UserRole;
import com.finanz.repository.CategoryRepository;
import com.finanz.repository.UserRepository;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner initializeData(CategoryRepository categories, UserRepository users, PasswordEncoder encoder,
            @Value("${app.admin.email:}") String adminEmail, @Value("${app.admin.password:}") String adminPassword,
            @Value("${app.demo.enabled:false}") boolean demoEnabled,
            @Value("${app.demo.email:}") String demoEmail, @Value("${app.demo.password:}") String demoPassword) {
        return args -> {
            seedCategory(categories, "Alimentación", MovementType.GASTO);
            seedCategory(categories, "Transporte", MovementType.GASTO);
            seedCategory(categories, "Estudio", MovementType.GASTO);
            seedCategory(categories, "Ocio", MovementType.GASTO);
            seedCategory(categories, "Otros", MovementType.GASTO);
            seedCategory(categories, "Salario", MovementType.INGRESO);
            seedCategory(categories, "Otros ingresos", MovementType.INGRESO);
            if (!adminEmail.isBlank() && !adminPassword.isBlank() && !users.existsByEmailIgnoreCase(adminEmail)) {
                User admin = new User();
                admin.setName("Administrador");
                admin.setEmail(adminEmail.trim().toLowerCase());
                
                admin.setPasswordHash(encoder.encode(adminPassword));
                admin.setRole(UserRole.ADMIN);
                users.save(admin);
            }
            if (demoEnabled) {
                if (demoEmail.isBlank() || demoPassword.length() < 8) {
                    throw new IllegalStateException("El usuario demo requiere correo y contraseña de al menos 8 caracteres");
                }
                if (!users.existsByEmailIgnoreCase(demoEmail)) {
                    User demo = new User();
                    demo.setName("Usuario Demo");
                    demo.setEmail(demoEmail.trim().toLowerCase());
                    demo.setPasswordHash(encoder.encode(demoPassword));
                    demo.setRole(UserRole.USER);
                    users.save(demo);
                }
            }
        };
    }

    private void seedCategory(CategoryRepository repository, String name, MovementType type) {
        boolean exists = repository.findAll().stream().anyMatch(category -> category.isDefaultCategory()
            && category.getType() == type && category.getName().equalsIgnoreCase(name));
        if (!exists) {
            Category category = new Category();
            category.setName(name);
            category.setType(type);
            category.setDefaultCategory(true);
            repository.save(category);
        }
    }
}
