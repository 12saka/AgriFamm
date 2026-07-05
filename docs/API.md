# API Documentation - FarmERP

All API requests require the header: `Content-Type: application/json`.
Protected routes require a Bearer token: `Authorization: Bearer <JWT_TOKEN>`.

## Public Auth Endpoints

### 1. Register Account
* **URL**: `POST /api/auth/register`
* **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }
  ```
* **Response**: `201 Created`
  ```json
  {
    "user": {
      "id": "uuid-string",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "WORKER"
    },
    "token": "jwt-token-string"
  }
  ```

### 2. Sign In
* **URL**: `POST /api/auth/login`
* **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
* **Response**: `200 OK` (returns user credentials and session token).

---

## Protected Resource Endpoints

### Farms
* **GET `/api/farms`**: Retrieve user's registered farms.
* **POST `/api/farms`**: Create a new farm.
* **GET `/api/farms/:id`**: Get farm details with sub-resource summaries.
* **PATCH `/api/farms/:id`**: Update farm metadata.
* **DELETE `/api/farms/:id`**: Remove a farm.

### Fields
* **GET `/api/fields?farmId=<id>`**: Fetch fields for a farm.
* **POST `/api/fields`**: Create a new field.

### Crops
* **GET `/api/crops?fieldId=<id>`**: Get crop logs inside a field.
* **POST `/api/crops`**: Log new crop planting.

### Reports
* **GET `/api/reports/summary?farmId=<id>`**: Aggregates all operational counts, finance sums, and category-level inventory counts.

### Weather
* **GET `/api/weather?location=<string>`**: Simulated forecast conditions for the farm location.
