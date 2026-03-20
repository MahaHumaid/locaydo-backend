# Locaydo — Local Marketplace for Gaza Strip

A full REST API backend for a local e-commerce marketplace, built with Spring Boot.

## Features

- JWT Authentication (register, login, forgot password via email)
- Seller profiles with ratings and reviews
- Product management with image upload
- Favorites system for products and sellers
- Role-based access with Spring Security
- Clean layered architecture: Controller → Service → Repository → DTO

## Tech Stack

| Technology | Version |
|---|---|
| Java | 17 |
| Spring Boot | 3.2.0 |
| Spring Security | 6.x |
| JPA / Hibernate | 6.x |
| MySQL | 8.x |
| Maven | 3.x |
| Lombok | latest |

## Project Structure

```
src/main/java/com/locaydo/
├── config/         # Security and MVC configuration
├── controller/     # REST API endpoints
├── dto/            # Data Transfer Objects
├── model/          # JPA Entities
├── repository/     # Data access layer
├── security/       # JWT filter and utilities
└── service/        # Business logic
```

## Getting Started

### Prerequisites
- Java 17+
- MySQL 8+
- Maven 3+

### Setup

1. Create the database:
```sql
CREATE DATABASE locaydodb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Then run `database_setup.sql` to create all tables.

2. Configure `src/main/resources/application.properties`:
```properties
spring.datasource.password=YOUR_DB_PASSWORD
jwt.secret=YOUR_SECRET_KEY_MIN_32_CHARS
spring.mail.username=YOUR_EMAIL
spring.mail.password=YOUR_EMAIL_PASSWORD
```

3. Run the project:
```bash
mvn spring-boot:run
```

4. Open in browser:
```
http://localhost:8088
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login and get JWT |
| POST | /api/auth/forgot-password | Send reset email |
| GET | /api/products | Get all products |
| POST | /api/products | Add new product |
| GET | /api/sellers | Get all sellers |
| POST | /api/favorites/products/{id} | Add to favorites |
| POST | /api/sellers/{id}/rate | Rate a seller |

## Database Schema

| Table | Description |
|---|---|
| users | User accounts |
| seller_profiles | Seller info and ratings |
| products | Product listings |
| product_images | Product image URLs |
| ratings | Seller ratings |
| favorite_products | User saved products |
| favorite_sellers | User saved sellers |
