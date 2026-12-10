# Pennywise — Personal Finance & Budget Management Platform

<p align="center">
  <strong>Take Control of Your Money. Build Better Financial Habits.</strong>
</p>

<p align="center">
  A modern personal finance management platform designed to simplify financial tracking, budgeting, and financial decision-making through an organized and intuitive experience.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-Pennywise-0D2B52?style=for-the-badge" alt="Pennywise">
  <img src="https://img.shields.io/badge/Backend-C%23-512BD4?style=for-the-badge&logo=dotnet&logoColor=white" alt="C#">
  <img src="https://img.shields.io/badge/Framework-ASP.NET%20Core-512BD4?style=for-the-badge&logo=dotnet&logoColor=white" alt="ASP.NET Core">
  <img src="https://img.shields.io/badge/Database-SQL%20Server-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white" alt="SQL Server">
  <img src="https://img.shields.io/badge/Architecture-Layered-1677B8?style=for-the-badge" alt="Layered Architecture">
  <img src="https://img.shields.io/badge/Status-In%20Development-orange?style=for-the-badge" alt="In Development">
</p>

---

## Overview

**Pennywise** is a web-based personal finance and budget management application developed to help individuals gain better control over their financial lives.

Managing money effectively requires more than simply recording income and expenses. It requires visibility, organization, consistency, and the ability to understand financial behavior.

Pennywise addresses these challenges by bringing essential financial management capabilities together in one centralized platform.

Users can organize their financial activities, monitor transactions, manage budgets, categorize expenses, and gain meaningful insights into their spending patterns.

Originally introduced as a mini project, Pennywise received positive feedback from our instructor. This encouraged the team to expand the original concept and develop it into a more comprehensive Full-Stack .NET graduation project.

Our vision is to create a reliable, maintainable, and user-friendly financial platform that combines practical financial tools with clean software architecture.

## The Vision Behind Pennywise

We believe that financial awareness starts with visibility.

Pennywise is built around three fundamental principles:

- **Track:** Keep financial activities organized and maintain a clear record of income and expenses.
- **Plan:** Set budgets, organize spending categories, and plan financial activities.
- **Save:** Understand spending habits and make more informed financial decisions.

Our goal is to make personal financial management more accessible, organized, and understandable.

---

## Core Features & Modules

Pennywise is designed as a collection of interconnected financial modules that work together to provide a unified experience.

### 1. Dashboard & Financial Overview

The dashboard serves as the central workspace for understanding a user's financial situation.

Key capabilities include:

- Overview of financial activities.
- Income and expense summaries.
- Financial statistics.
- Spending insights and visual representations.
- Quick access to essential financial operations.

### 2. Transaction Management

A dedicated module for managing everyday financial activities.

Features include:

- Create financial transactions.
- View transaction history.
- Update existing transactions.
- Delete transactions.
- Organize transactions by type and category.
- Track income and expenses.

### 3. Budget Management

Budget management helps users establish financial limits and monitor their spending.

Planned capabilities include:

- Create and manage budgets.
- Define budget limits.
- Monitor spending against allocated budgets.
- Organize monthly financial plans.
- Track budget utilization.

### 4. Category Management

Categories provide a structured way to organize financial activities.

They help users classify transactions and understand where their money is going.

### 5. Authentication & User Management

Pennywise incorporates an authentication layer designed to support secure user access.

The current authentication integration includes:

- Login and registration request models.
- Authentication response DTOs.
- User profile DTOs.
- Authentication service abstraction.
- JWT token generation service.
- Authentication controller.
- Claims principal extensions.
- JWT configuration settings.
- Dependency injection registration.
- Exception handling middleware.

The authentication module is being integrated with the existing application architecture.

### 6. Financial Reports & Analytics

The project also aims to provide meaningful insights into financial behavior through:

- Financial activity summaries.
- Income and expense analysis.
- Spending pattern visualization.
- Financial reports.
- Better understanding of monthly financial activities.

---

## Technology Stack

Pennywise is developed using Microsoft technologies and modern web development tools.

### Frontend

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive layouts |
| JavaScript | Client-side functionality |
| Chart.js | Financial data visualization |
| Lucide Icons | Consistent interface icons |

### Backend

| Technology | Purpose |
|---|---|
| C# | Primary backend programming language |
| ASP.NET Core | Backend application framework |
| RESTful APIs | Communication between application components |
| Entity Framework Core | Data access and database interaction |
| JWT | Token-based authentication |

### Database

| Technology | Purpose |
|---|---|
| Microsoft SQL Server | Relational database management |
| SQL Server LocalDB | Local development database |
| Entity Framework Core | Entity and database configuration |

### Development Environment

- Visual Studio
- Git
- GitHub
- .NET SDK

---

## Software Architecture

One of the main objectives of Pennywise is to maintain a clean and organized backend structure.

The backend follows a **Layered Architecture** that separates application responsibilities into independent projects.

This approach improves maintainability, reduces dependencies between components, and makes future development easier.

### Architecture Layers

| Project | Responsibility |
|---|---|
| `Pennywise.Presentation` | Application entry point, controllers, middleware, and presentation concerns |
| `Pennywise.BLL` | Business logic, application services, interfaces, and DTOs |
| `Pennywise.DAL` | Database context, entities, configurations, and data access |
| `Pennywise.Common` | Shared enums, exceptions, and common application components |

### Architecture Overview

```mermaid
flowchart TD
    A[User / Web Client] --> B[Presentation Layer]
    B --> C[Business Logic Layer]
    C --> D[Data Access Layer]
    D --> E[(SQL Server Database)]
    F[Common Layer] -. Shared Components .-> B
    F -. Shared Components .-> C
    F -. Shared Components .-> D
```

### Architectural Principles

The project structure emphasizes:

- Separation of concerns.
- Reusable application components.
- Service and interface abstractions.
- Centralized dependency injection.
- Organized data models and DTOs.
- Consistent exception handling.
- Maintainable database configurations.

---

## Authentication Architecture

Authentication is designed around dedicated services rather than placing all authentication logic directly inside controllers.

The authentication workflow includes:

1. Receiving login or registration requests.
2. Processing requests through the authentication layer.
3. Using the authentication service to handle application logic.
4. Generating JWT tokens through the token service.
5. Returning authentication responses and relevant user information.

### Authentication Components

```text
Pennywise.BLL/
├── DTOs/
│   └── Auth/
│       ├── AuthResponseDto.cs
│       ├── LoginRequestDto.cs
│       ├── RegisterRequestDto.cs
│       └── UserProfileDto.cs
│
├── Interfaces/
│   ├── IAuthService.cs
│   └── IJwtTokenService.cs
│
├── Services/
│   ├── AuthService.cs
│   └── JwtTokenService.cs
│
└── Settings/
    └── JwtSettings.cs
```

This structure allows authentication responsibilities to remain organized and independent from the presentation layer.

---

## Project Structure

The repository is organized to make the codebase easier to navigate and maintain.

```text
Expense-Budget-Tracker/
│
├── .gitignore
│
├── Pennywise/
│   │
│   ├── Pennywise.sln
│   │
│   ├── Pennywise.Common/
│   │   ├── Enums/
│   │   └── Exceptions/
│   │
│   ├── Pennywise.BLL/
│   │   ├── DTOs/
│   │   │   └── Auth/
│   │   ├── Interfaces/
│   │   ├── Services/
│   │   ├── Settings/
│   │   └── DependencyInjection.cs
│   │
│   ├── Pennywise.DAL/
│   │   ├── Configurations/
│   │   ├── Data/
│   │   ├── Entities/
│   │   └── DependencyInjection.cs
│   │
│   ├── Pennywise.Presentation/
│   │   ├── Controllers/
│   │   ├── Extensions/
│   │   ├── Middleware/
│   │   ├── Properties/
│   │   ├── Program.cs
│   │   └── appsettings.json
│   │
│   └── README.md
│
└── README.md
```

*The structure above highlights the main backend components included in the current project integration.*

---

## Getting Started

Follow these instructions to prepare the project for local development.

### Prerequisites

Before running Pennywise, make sure you have:

- Visual Studio with the required .NET development workload.
- A compatible .NET SDK.
- Microsoft SQL Server or SQL Server LocalDB.
- Git installed.
- A GitHub account for repository collaboration.

### 1. Clone the Repository

```bash
git clone https://github.com/GhofranMohamed2006/Expense-Budget-Tracker.git
```

### 2. Navigate to the Project

```bash
cd Expense-Budget-Tracker
```

### 3. Open the Solution

Open the following solution in Visual Studio:

```text
Pennywise/Pennywise.sln
```

### 4. Restore Dependencies

```bash
dotnet restore Pennywise/Pennywise.sln
```

### 5. Configure the Database

Configure the `DefaultConnection` connection string according to your local SQL Server environment.

Example:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "YOUR_SQL_SERVER_CONNECTION_STRING"
  }
}
```

### 6. Configure JWT Settings

JWT configuration must use a secure secret key stored outside source control.

For local development, navigate to the presentation project:

```powershell
cd Pennywise/Pennywise.Presentation
```

Initialize User Secrets:

```powershell
dotnet user-secrets init
```

Set the JWT key:

```powershell
dotnet user-secrets set "Jwt:Key" "YOUR_SECURE_RANDOM_SECRET_KEY"
```

You can also store your connection string using User Secrets:

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "YOUR_SQL_SERVER_CONNECTION_STRING"
```

**Security note:** Never commit production credentials, private keys, real database passwords, or JWT secrets to GitHub.

### 7. Build the Solution

From the repository root:

```powershell
dotnet build Pennywise/Pennywise.sln
```

### 8. Run the Application

```powershell
dotnet run --project Pennywise/Pennywise.Presentation/Pennywise.Presentation.csproj
```

Make sure the required database configuration and application dependencies are available before running the application.

---

## Development Workflow

Pennywise is developed collaboratively using Git and GitHub.

The team follows a feature-based branching workflow to keep development organized.

### Branching Strategy

```text
main
│
├── feature/transactions
│
├── authentication
│
├── feature/budget-management
│
├── feature/settings-categories
│
└── Reports-&-Integration
```

Feature branches are developed independently and integrated through Pull Requests.

### Example Git Workflow

```bash
# Update repository information
git fetch origin

# Switch to your feature branch
git switch feature/transactions

# Update the branch
git pull origin feature/transactions

# Merge another feature branch
git merge origin/authentication

# Push the updated branch
git push origin feature/transactions
```

### Pull Request Guidelines

Before merging changes into the main branch:

- Ensure the code follows the existing project architecture.
- Resolve all merge conflicts.
- Review modified and newly added files.
- Verify configuration and security settings.
- Build and test the affected components.
- Provide a clear Pull Request description.

---

## Project Roadmap

Pennywise is continuously evolving. The following roadmap represents the project's development direction.

| Area | Development Goal |
|---|---|
| Authentication | Complete authentication integration and validation |
| Transactions | Enhance transaction management |
| Budget Management | Expand budget planning and monitoring |
| Categories | Improve category organization |
| Dashboard | Enhance financial summaries |
| Reports | Expand analytics and reporting |
| Security | Strengthen application security |
| Testing | Improve testing and integration validation |
| UI/UX | Continue improving usability and responsiveness |

---

## Team & Contributors

Pennywise is developed by **FullStack .NET — Team 4** as part of the DEPI Full Stack .NET Training Program.

### Team Leader

**Ghofran Mohamed Saad Saeed**

### Development Team

| Team Member | Responsibility |
|---|---|
| Ahmed Said Khalifa Kopash | Development Team |
| Ebrahim Mohamed Ebrahim Elghazaly | Development Team |
| Mohamed Saeed Basyouni Osman | Development Team |
| Youssef Sameh Sayed Hegazy | Development Team |
| Ziad Osama Abdelaziz Elfeky | Development Team |

We believe that effective teamwork, clear communication, and well-organized development practices are essential to building successful software.

### Project Links

- **GitHub Repository:** https://github.com/GhofranMohamed2006/Expense-Budget-Tracker
- **Development Branch:** `feature/transactions`
- **Project:** Pennywise — Expense & Budget Tracker

---

## Project Background

Pennywise started as a small academic mini project.

Following positive feedback from our instructor, the team decided to expand the original idea and build a more complete financial management application.

This transformation introduced a stronger focus on:

- Software architecture.
- Backend development.
- Database design.
- Authentication.
- Feature integration.
- Team collaboration.
- Code organization and maintainability.

The project represents our practical application of the concepts and technologies learned throughout the Full Stack .NET training program.

---

## License & Educational Purpose

Pennywise was developed for educational purposes as part of the **DEPI Full Stack .NET Training Program**.

It is intended to demonstrate practical software engineering, collaborative development, database integration, and full-stack application development.

No separate open-source license has been specified for this repository.

---

<p align="center">
  <strong>Pennywise</strong>
  <br>
  Track. Plan. Save.
  <br><br>
  Built with dedication by <strong>FullStack .NET — Team 4</strong>
  <br>
  <em>Turning financial complexity into clarity.</em>
</p>
