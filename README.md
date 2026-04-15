<div align="center">

# 💸 Spend Smart
### Personal Finance Management System

[![Java](https://img.shields.io/badge/Java-17-orange?style=for-the-badge&logo=java)](https://www.java.com)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-brightgreen?style=for-the-badge&logo=springboot)](https://spring.io/projects/spring-boot)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Maven](https://img.shields.io/badge/Maven-3.x-red?style=for-the-badge&logo=apachemaven)](https://maven.apache.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

> A full-stack personal finance manager to track income, expenses, and budgets — powered by **Java Spring Boot** + **PostgreSQL**.

[Features](#-features) • [Tech Stack](#️-tech-stack) • [Setup](#️-setup--installation) • [API Testing](#-api-testing) • [Contributing](#-contributing)

</div>

---

## 📌 Overview

**Spend Smart** is a full-stack personal finance management system that helps users take control of their money. Built with a clean layered architecture using **Java Spring Boot** on the backend and a lightweight **HTML + Tailwind CSS** frontend, it provides structured APIs for managing income, expenses, and budgets — along with built-in test pages for quick API validation.

---

## 🏗️ Architecture

The project follows a standard **Spring Boot layered architecture**:

```
Request → Controller → Service → Repository → Database
                  ↕
               DTO / Entity
                  ↕
         Security / Exception Handler
```

| Layer | Responsibility |
|-------|---------------|
| **Controller** | Handles incoming HTTP requests |
| **Service** | Business logic |
| **Repository** | Database interaction via Spring Data JPA |
| **Entity** | JPA-mapped database models |
| **DTO** | Data transfer between layers |
| **Security** | Spring Security authentication & authorization |
| **Exception Handler** | Centralized error handling |

---

## ✨ Features

### 🔐 Authentication & Security
- Spring Security integration
- Protected API endpoints
- Authentication required for sensitive operations

### 💰 Expense Management
- Add, update, and delete expenses
- Category-based classification

### 📈 Income Tracking
- Manage multiple income sources
- Full CRUD support

### 🎯 Budget Management
- Set per-category budgets
- Track spending vs. budget in real time

### 📊 Analytics & Insights
- Financial summaries and reports
- Spending pattern analysis

### 🧪 Built-in API Testing UI
- Included HTML test pages — no Postman required

---

## 🛠️ Tech Stack

### Backend
| Technology | Version |
|-----------|---------|
| Java | 17 |
| Spring Boot | 3.x |
| Spring Security | 6.x |
| Spring Data JPA | 3.x |
| Maven | 3.x |

### Frontend
| Technology | Purpose |
|-----------|---------|
| HTML / CSS / JavaScript | UI structure |
| Tailwind CSS | Utility-first styling |
| Vite | Frontend build tool |

### Database
| Option | Usage |
|--------|-------|
| **PostgreSQL 15+** | Production (recommended) |
| H2 | In-memory fallback for dev/testing |

---

## 📂 Project Structure

```
spend-smart/
│
├── backend/
│   ├── src/main/java/com/finance/
│   │   ├── component/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── exception/
│   │   ├── repository/
│   │   ├── security/
│   │   ├── service/
│   │   └── PersonalFinanceApplication.java
│   │
│   ├── src/main/resources/
│   │   └── application.properties
│   ├── pom.xml
│   └── backend-structure.md
│
├── frontend/
│   ├── index.html
│   ├── test_api.html
│   ├── test_budget_auth.html
│   ├── test_analytics.html
│   ├── test_complete_analytics.html
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── package.json
│
└── README.md
```

---

## ⚙️ Setup & Installation

### 🔧 Prerequisites

Make sure the following are installed on your system:

- [Java 17+](https://adoptium.net/)
- [Maven 3.x](https://maven.apache.org/)
- [Node.js 18+](https://nodejs.org/) (for frontend)
- [PostgreSQL 15+](https://www.postgresql.org/download/)

---

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/knarendrakumar187/spend-smart.git
cd spend-smart
```

---

### 2️⃣ Set Up PostgreSQL Database

Open your PostgreSQL shell or a client like pgAdmin and run:

```sql
CREATE DATABASE spendsmart;
```

> You can use any PostgreSQL user with access to the database. The default user is `postgres`.

---

### 3️⃣ Configure the Backend

Edit `backend/src/main/resources/application.properties`:

```properties
# ─── PostgreSQL DataSource ───────────────────────────────────────────
spring.datasource.url=jdbc:postgresql://localhost:5432/spendsmart
spring.datasource.username=postgres
spring.datasource.password=your_password
spring.datasource.driver-class-name=org.postgresql.Driver

# ─── JPA / Hibernate ─────────────────────────────────────────────────
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

> ℹ️ If PostgreSQL is not configured, the app will fall back to **H2 in-memory** database automatically.

---

### 4️⃣ Add PostgreSQL Dependency

Ensure your `pom.xml` includes the PostgreSQL driver:

```xml
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>
```

---

### 5️⃣ Run the Backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The backend will start at: `http://localhost:8080`

---

### 6️⃣ Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Or open any HTML file directly in your browser:

```
frontend/index.html
```

---

## 🧪 API Testing

Built-in HTML test pages are provided for fast API testing without any external tools:

| File | Purpose |
|------|---------|
| `test_api.html` | General API testing |
| `test_budget_auth.html` | Budget & auth endpoints |
| `test_analytics.html` | Analytics API |
| `test_complete_analytics.html` | Full analytics suite |

> Open any of these in your browser after starting the backend server.

---

## 🚀 Usage Flow

```
1. Start Backend (Spring Boot on :8080)
        ↓
2. Open Frontend / Test Pages
        ↓
3. Register / Login
        ↓
4. Add Income Sources
        ↓
5. Log Expenses by Category
        ↓
6. Set & Track Budgets
        ↓
7. View Analytics & Summaries
```

---

## 🔐 Security

- Spring Security 6 configured out of the box
- All sensitive endpoints are protected
- Authentication required before accessing finance data
- Future roadmap includes full **JWT token-based authentication**

---

## 📈 Key Learning Outcomes

- Spring Boot layered architecture (Controller → Service → Repository)
- REST API design with DTO separation
- PostgreSQL integration with Spring Data JPA
- Spring Security for endpoint protection
- Real-world backend structuring for a finance domain

---

## 🤝 Contributing

Contributions are welcome! Here's how:

```bash
# 1. Fork the repo
# 2. Create your feature branch
git checkout -b feature/your-feature-name

# 3. Commit your changes
git commit -m "feat: add your feature description"

# 4. Push to the branch
git push origin feature/your-feature-name

# 5. Open a Pull Request
```

---

## 🔥 Roadmap

- [ ] React-based full UI frontend
- [ ] Charts & dashboards (Chart.js / Recharts)
- [ ] JWT authentication
- [ ] Cloud deployment (AWS / Railway)
- [ ] Mobile responsiveness
- [ ] Email notifications for budget alerts
- [ ] Export reports as PDF / CSV

---

## 📜 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Narendra Kumar Kommineni**

[![GitHub](https://img.shields.io/badge/GitHub-knarendrakumar187-black?style=flat-square&logo=github)](https://github.com/knarendrakumar187)

---

<div align="center">

⭐ **If you found this project helpful, give it a star on GitHub!** ⭐

</div>
