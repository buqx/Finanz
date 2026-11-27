# Modelo entidad-relación

El esquema relacional se crea mediante Hibernate a partir de las entidades JPA. Los campos monetarios usan `DECIMAL(19,2)`; los IDs son `BIGINT` generados. Los enums se persisten como `VARCHAR`, no como ordinal numérico.

```mermaid
erDiagram
    USER ||--o{ TRANSACTION : registra
    USER ||--o{ BUDGET : define
    USER ||--o{ SAVING_GOAL : establece
    USER o|--o{ CATEGORY : posee
    CATEGORY o|--o{ TRANSACTION : clasifica
    CATEGORY o|--o{ BUDGET : limita
    SAVING_GOAL ||--o{ GOAL_CONTRIBUTION : recibe

    USER {
        BIGINT id PK
        VARCHAR_100 name
        VARCHAR_180 email UK
        VARCHAR password_hash
        VARCHAR_20 role
        CHAR_3 currency
        BOOLEAN compact_view
        TIMESTAMP created_at
    }

    CATEGORY {
        BIGINT id PK
        VARCHAR_80 name
        VARCHAR_10 type
        BOOLEAN es_default
        BIGINT user_id FK "nullable; null para categoría base"
    }

    TRANSACTION {
        BIGINT id PK
        DECIMAL_19_2 amount
        VARCHAR_10 type
        DATE transaction_date
        VARCHAR_300 description
        BIGINT user_id FK
        BIGINT category_id FK "nullable"
    }

    BUDGET {
        BIGINT id PK
        INTEGER budget_year
        INTEGER budget_month
        DECIMAL_19_2 amount_limit
        INTEGER alert_threshold
        BIGINT user_id FK
        BIGINT category_id FK "nullable; null representa global"
    }

    SAVING_GOAL {
        BIGINT id PK
        VARCHAR_120 name
        DECIMAL_19_2 target_amount
        DATE deadline
        VARCHAR_15 status
        BIGINT user_id FK
    }

    GOAL_CONTRIBUTION {
        BIGINT id PK
        DECIMAL_19_2 amount
        VARCHAR_200 note "nullable"
        TIMESTAMP contributed_at
        BIGINT goal_id FK
    }
```

## Relaciones y cardinalidad

- Un usuario tiene cero o muchas transacciones, presupuestos y metas. Cada una de esas filas pertenece a exactamente un usuario.
- Un usuario puede poseer categorías personales. Las categorías base tienen `user_id` nulo y son compartidas. Una categoría puede clasificar cero o muchas transacciones y estar asociada a cero o muchos presupuestos.
- La categoría de una transacción es opcional; también es opcional la categoría de un presupuesto. Un presupuesto sin categoría representa un límite global mensual.
- Una meta pertenece a un usuario y puede recibir cero o muchos aportes. El aporte tiene FK obligatoria a `saving_goals`; el usuario se obtiene recorriendo `contribution.goal.user`, no existe `user_id` directo en aportes.

## Restricciones e índices

- `users.email` es único; nombre, correo, hash de contraseña, rol, moneda y fecha de creación son obligatorios.
- Categoría: nombre y tipo obligatorios. `type` está limitado a `INGRESO` o `GASTO`; `es_default` indica categoría base. La tabla define una unicidad compuesta `(user_id, name)`.
- Movimiento, presupuesto, meta y aporte exigen montos positivos en validación y, donde se declara `@Check`, también en la base. Montos monetarios tienen precisión 19 y escala 2.
- `alert_threshold` está entre 1 y 100. El periodo de presupuesto se guarda como año y mes.
- Índices declarados: transacciones por `(user_id, transaction_date)`, por `(user_id, type, transaction_date)` y por categoría; presupuestos por `(user_id, budget_year, budget_month)` y categoría; metas por `(user_id, status)`; aportes por `(goal_id, contributed_at)`; categorías por `user_id`.

El diagrama representa las FKs declaradas en las entidades. No existen entidades de reto en el alcance actual de este esquema.
