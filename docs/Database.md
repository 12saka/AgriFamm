# Database Documentation - FarmERP

FarmERP uses a **PostgreSQL** relational database. Database schema mappings and clients are generated using **Prisma ORM**.

## Entity Relationship Schema

The database model centers around a core `User` who owns one or more `Farms`. A `Farm` acts as the primary grouping node for all agricultural resources:

```mermaid
erDiagram
    USER ||--o{ FARM : owns
    FARM ||--o{ FIELD : contains
    FIELD ||--o{ CROP : planted_in
    FARM ||--o{ LIVESTOCK : houses
    FARM ||--o{ STORAGE : uses
    FARM ||--o{ INVENTORY : stocks
    FARM ||--o{ FINANCE : records
    FARM ||--o{ EQUIPMENT : uses
    FARM ||--o{ WORKFORCE : employs
    STORAGE ||--o{ INVENTORY : stores
    USER ||--o{ NOTIFICATION : receives
```

## Model Descriptions

1. **User**: Holds system user information. Role options include `ADMIN`, `MANAGER`, and `WORKER`.
2. **Farm**: Represents the operational property, holding size in hectares, geographic coordinates, and description.
3. **Field**: Sub-divisions of a Farm land area. Linked to specific `Crops`.
4. **Crop**: Specific plant varieties planted in a Field. Tracks status (`PLANTED`, `GROWING`, `HARVESTED`, `FAILED`), planting date, harvest date, and expected/actual yields.
5. **Livestock**: Animals (Cattle, Sheep, etc.) tagged with a unique identifier (`tagId`). Tracks birthdate, weights, and health status.
6. **Storage**: Physical warehouses, silos, or cold rooms with unit capacity checks.
7. **Inventory**: Operational items (seeds, fertilizers, fuel, feed) associated with optional storage locations.
8. **Finance**: Income and expense logs containing amount, date, and agricultural category.
9. **Equipment**: Tractors, combines, and other machinery tracking maintenance cycles.
10. **Workforce**: Employees or contractors assigned to a farm with predefined roles (`FARM_HAND`, `TRACTOR_DRIVER`, `AGRONOMIST`, etc.).
11. **Notification**: Warning and alerts issued to specific users.
