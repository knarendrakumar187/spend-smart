🚀 Spend Smart – Personal Finance Manager
📌 Overview

Spend Smart is a full-stack personal finance management system built using Java Spring Boot for the backend and a lightweight frontend using HTML, JavaScript, and Tailwind CSS.

It allows users to manage income, expenses, budgets, and analyze financial data through structured APIs and test interfaces.

🏗️ Architecture

This project follows a layered architecture (best practice in Spring Boot):

Controller Layer → Handles API requests
Service Layer → Business logic
Repository Layer → Database interaction
Entity Layer → Database models
DTO Layer → Data transfer objects
Security Layer → Authentication & authorization
Exception Handling → Centralized error handling
✨ Features
🔐 Authentication & Security
Spring Security integration
Secure API access
💰 Expense Management
Add / update / delete expenses
Categorization support
📈 Income Tracking
Manage multiple income sources
🎯 Budget Management
Set and track budgets
📊 Analytics APIs
Financial insights & summaries
🧪 API Testing UI
HTML test pages included for quick testing
🛠️ Tech Stack
Backend
☕ Java 17
🌱 Spring Boot
🔐 Spring Security
🗄️ Spring Data JPA
📦 Maven
Frontend
HTML, CSS, JavaScript
Tailwind CSS
Vite
Database
MySQL / H2 (configurable)
📂 Project Structure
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
│   ├── pom.xml
│   └── backend-structure.md
│
├── frontend/
│   ├── index.html
│   ├── test_*.html        # API testing pages
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── package.json
│
└── README.md
⚙️ Setup & Installation
🔧 Prerequisites
Java 17+
Maven
Node.js (for frontend)
MySQL (optional)
1️⃣ Clone Repository
git clone https://github.com/knarendrakumar187/spend-smart.git
cd spend-smart
2️⃣ Run Backend
cd backend
mvn clean install
mvn spring-boot:run
⚙️ Configure Database

Edit application.properties:

spring.datasource.url=jdbc:mysql://localhost:3306/spendsmart
spring.datasource.username=root
spring.datasource.password=your_password

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

👉 If not configured, project may run with default (H2).

3️⃣ Run Frontend
cd frontend
npm install
npm run dev

OR open directly:

index.html
🧪 API Testing

You already included test pages 👇

test_api.html
test_budget_auth.html
test_analytics.html
test_complete_analytics.html

👉 These help test APIs without Postman.

🚀 Usage Flow
Start backend server
Open frontend / test pages
Register/Login
Add income & expenses
Track analytics & budgets
🔐 Security
Spring Security configured
Protected endpoints
Authentication required for sensitive APIs
📈 Key Learning Outcomes
Spring Boot layered architecture
REST API design
DTO & entity separation
Authentication using Spring Security
Real-world backend structuring
🤝 Contributing
Fork the repo
Create a new branch
Commit changes
Push to branch
Open Pull Request
📜 License

MIT License

👨‍💻 Author

Narendra Kumar Kommineni

GitHub: https://github.com/knarendrakumar187
⭐ Support

If you like this project, give it a ⭐ on GitHub!

🔥 Future Improvements
React-based frontend (full UI)
Charts & dashboards (Chart.js)
JWT authentication
Cloud deployment (AWS)
Mobile responsiveness
