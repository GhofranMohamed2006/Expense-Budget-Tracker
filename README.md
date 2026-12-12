# Pennywise — Personal Finance & Budget Management Platform

<p align="center">
  <strong>Take Control of Your Money. Build Better Financial Habits.</strong>
</p>

<p align="center">
  A personal finance management platform designed to help users organize income and expenses, manage budgets, and understand their financial activity through a clear and structured experience.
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

## Table of Contents

- [Overview](#overview)
- [The Vision Behind Pennywise](#the-vision-behind-pennywise)
- [Core Features & Modules](#core-features--modules)
- [Reports Module](#reports-module)
- [Technology Stack](#technology-stack)
- [Software Architecture](#software-architecture)
- [Authentication Architecture](#authentication-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Reports API Reference](#reports-api-reference)
- [Development Workflow](#development-workflow)
- [Project Roadmap](#project-roadmap)
- [Team & Contributors](#team--contributors)
- [Project Background](#project-background)
- [License & Educational Purpose](#license--educational-purpose)

---

## Overview

**Pennywise** is a web-based personal finance and budget management application developed to help individuals gain better control over their financial lives.

Managing money effectively requires more than simply recording income and expenses. It requires visibility, organization, consistency, and the ability to understand financial behavior.

Pennywise aims to bring essential financial management capabilities together in one organized platform. Users can record financial activities, monitor transactions, manage budgets, categorize expenses, and gain insights into their spending patterns.

Originally introduced as a mini project, Pennywise received positive feedback from our instructor. This encouraged the team to expand the original concept and develop it into a more comprehensive Full-Stack .NET graduation project.

Our vision is to create a reliable, maintainable, and user-friendly financial platform that combines practical financial tools with clean software architecture.

## The Vision Behind Pennywise

We believe that financial awareness starts with visibility. Pennywise is built around three principles:

- **Track:** Keep financial activities organized and maintain a clear record of income and expenses.
- **Plan:** Set budgets, organize spending categories, and plan financial activities.
- **Save:** Understand spending habits and make more informed financial decisions.

Our goal is to make personal financial management more accessible, organized, and understandable.

---

## Core Features & Modules

Pennywise is designed as a collection of financial modules. The project is under active development, and individual capabilities may have different integration and completion statuses.

### 1. Dashboard & Financial Overview

The dashboard is intended to provide a central overview of a user's financial situation, including:

- Income and expense summaries.
- Financial activity statistics.
- Spending insights and visual representations.
- Quick access to essential financial operations.

### 2. Transaction Management

The transaction module provides operations for managing everyday financial activities:

- Create, view, update, and delete transactions.
- Record income, expenses, and transfers.
- Associate transactions with accounts and categories.
- Retrieve transaction history.
- Filter transactions by type, account, category, and date range.
- Paginate transaction results.

### 3. Budget Management

Budget management is intended to help users establish financial limits and monitor spending:

- Create and manage budgets.
- Define budget amounts.
- Associate budgets with users and optional categories.
- Organize budgets by month and year.
- Monitor spending against allocated budgets as the related integration is completed.

### 4. Category Management

Categories provide a structured way to organize financial activities. They help users classify transactions and understand where their money is going. The data model distinguishes between income and expense categories and supports default categories as well as user-owned categories.

### 5. Authentication & User Management

The authentication work includes the following components in the current integration effort:

- Login and registration request models.
- Authentication response and user profile DTOs.
- Authentication service abstraction.
- JWT token generation service.
- Authentication controller.
- Claims-principal extensions.
- JWT configuration settings.
- Dependency-injection registration.
- Exception-handling middleware.

The authentication flow and its configuration must be validated in the integrated application before being considered production-ready. In particular, signing keys and connection strings must be supplied through secure configuration rather than committed credentials.

### 6. Financial Reports & Analytics

The Reports work is maintained as a separately prepared .NET 10 API module for future integration with the main Pennywise solution. It is designed to provide:

- Financial summary information.
- Monthly report data.
- Category-based expense analysis.
- Trends across a selected number of months.

**Integration status:** The Reports module described below is intentionally isolated and does not currently configure a connection to the main Pennywise database or an authentication provider. Its API returns HTTP 503 for report requests when its data source is not configured. The health endpoint is independent of database availability.

---

## Reports Module

The Reports module was prepared as an independent .NET 10 API module for integration with the main Pennywise solution. Its current design keeps reporting calculations and HTTP infrastructure separated from the main application's database and authentication implementation.

### Module Architecture

The module is organized around the following responsibilities:

| Component | Responsibility |
|---|---|
| `Pennywise.Common` | Shared models, DTOs, repository contracts, and user-related contracts used by the reporting module. |
| `Pennywise.BLL` | Reporting calculations and business rules. |
| `Pennywise.DAL` | Data-access boundary and an adapter that is not yet configured for the production Pennywise database. |
| `Reports-Integration.PL` | ASP.NET Core API and HTTP infrastructure. |
| `Reports-Integration.Tests` | Isolated xUnit tests for the Reports module. |

### Important Integration Boundary

The Reports production repository is intentionally unconfigured at this stage:

- It does not reference the main Pennywise database or its EF Core context.
- It does not configure an external authentication provider.
- It does not directly reference other team members' application projects.
- It returns HTTP 503 for report requests when the data source is not configured.
- Its health endpoint remains independent of database availability.

Report requests expect an authenticated HTTP user context containing a `NameIdentifier` or `sub` claim. The Reports module itself does not configure the authentication provider; this is an integration responsibility for the host application.

### Reports Business Rules

The supplied Reports module description specifies these calculation rules:

- Transfers are excluded from income and expense totals.
- Balance is calculated as income minus expenses.
- Category percentages are calculated from total expenses.
- User filtering is enforced by the service and repository contract.
- Empty datasets return zero-valued calculations.
- Monthly trends include months without transactions.

These rules describe the reporting module's intended calculations. They do not imply that the module is already connected to the live Pennywise database.

### Reports Integration Plan

The planned integration sequence is:

1. Commit the independent Reports module to its development branch.
2. Push the branch to GitHub.
3. Open a Pull Request against the main project.
4. Review namespace and project-reference compatibility.
5. Implement an adapter for the actual Pennywise database.
6. Connect the existing authentication system and make the expected user claims available.
7. Register the adapter and authentication dependencies in the host application.
8. Run the integrated solution and its tests.

No production database connection or authentication-provider integration is performed by the isolated Reports module itself.

---

## Technology Stack

The project uses Microsoft technologies and common web-development tools. The exact usage and integration status of each component may vary by module.

### Frontend

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive layouts |
| JavaScript | Client-side functionality |
| Chart.js | Financial data visualization |
| Lucide Icons | Interface icons |

### Backend

| Technology | Purpose |
|---|---|
| C# | Primary backend programming language |
| .NET 10 | Target framework used by the current .NET projects |
| ASP.NET Core | Backend application framework and HTTP APIs |
| RESTful APIs | Communication between application components |
| Entity Framework Core | Object-relational mapping and data access |
| JWT | Token-based authentication in the main application integration |

### Database

| Technology | Purpose |
|---|---|
| Microsoft SQL Server | Relational database management |
| SQL Server LocalDB | Local development database option |
| Entity Framework Core | Entity mapping and database configuration |

### Development & Testing Tools

- Visual Studio
- Git and GitHub
- .NET SDK
- xUnit for the isolated Reports module tests

---

## Software Architecture

The main backend is organized using a layered architecture that separates application responsibilities into independent projects. This approach is intended to improve maintainability, reduce unnecessary dependencies, and make collaborative development easier.

### Main Application Layers

| Project | Responsibility |
|---|---|
| `Pennywise.Presentation` | Application entry point, controllers, middleware, and HTTP presentation concerns. |
| `Pennywise.BLL` | Business logic, application services, interfaces, validators, and DTOs. |
| `Pennywise.DAL` | Database context, entities, configurations, and data access. |
| `Pennywise.Common` | Shared enums, exceptions, models, and common application components. |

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
- Dependency injection.
- Organized data models and DTOs.
- Consistent exception handling.
- Maintainable database configurations.

---

## Authentication Architecture

Authentication is designed around dedicated services rather than placing all authentication logic directly inside controllers.

The authentication workflow is intended to:

1. Receive login or registration requests.
2. Validate and process requests through the authentication service.
3. Use the token service to generate JWTs.
4. Return authentication responses and relevant user information.
5. Make the authenticated user's identity available to protected endpoints through claims.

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

The Reports module expects an authenticated user context but does not configure its own authentication provider. The integration layer must connect it to the main application's authentication setup.

---

## Project Structure

The following is a logical overview of the main solution and the separately prepared Reports module. Exact folder placement and project names should be checked against the current repository solution file.

```text
Expense-Budget-Tracker/
│
├── Frontend/
│   ├── css/
│   ├── js/
│   ├── pages/
│   └── index.html
│
├── Pennywise/
│   ├── Pennywise.sln
│   ├── Pennywise.Common/
│   │   ├── Enums/
│   │   └── Exceptions/
│   ├── Pennywise.BLL/
│   │   ├── DTOs/
│   │   ├── Interfaces/
│   │   ├── Services/
│   │   ├── Validators/
│   │   └── Settings/
│   ├── Pennywise.DAL/
│   │   ├── Configurations/
│   │   ├── Data/
│   │   └── Entities/
│   └── Pennywise.Presentation/
│       ├── Controllers/
│       ├── Extensions/
│       ├── Middleware/
│       └── Program.cs
│
└── Reports Module (independent integration projects)
    ├── Reports-Integration.PL/
    └── Reports-Integration.Tests/
```

The Reports module is described separately because its data adapter and authentication integration are not configured in the supplied module specification.

---

## Getting Started

The commands below describe the main Pennywise solution setup. Confirm the solution and project paths in the checked-out branch before running them, because the repository has contained different presentation-project names during development.

### Prerequisites

- Visual Studio with the .NET development workload.
- A compatible .NET SDK for the project's target framework.
- Microsoft SQL Server or SQL Server LocalDB for local database development.
- Git installed.

### 1. Clone the Repository

```bash
git clone https://github.com/GhofranMohamed2006/Expense-Budget-Tracker.git
```

### 2. Navigate to the Repository

```bash
cd Expense-Budget-Tracker
```

### 3. Open the Solution

Open the solution file that exists in the current branch. The supplied project documentation has referenced:

```text
Pennywise/Pennywise.sln
```

### 4. Restore Dependencies

```powershell
dotnet restore
```

### 5. Configure the Database

Set the `DefaultConnection` connection string for your own SQL Server environment. Do not copy another developer's machine-specific server name into shared source control.

Example configuration shape:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "YOUR_SQL_SERVER_CONNECTION_STRING"
  }
}
```

### 6. Configure JWT Settings

The main application's JWT configuration requires a secure signing key. Keep real secrets outside Git. For local development, use .NET User Secrets from the relevant ASP.NET Core startup project:

```powershell
dotnet user-secrets init
dotnet user-secrets set "Jwt:Key" "YOUR_SECURE_RANDOM_SECRET_KEY"
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "YOUR_SQL_SERVER_CONNECTION_STRING"
```

The exact project directory for these commands depends on the startup project in the current branch.

### 7. Build the Main Solution

Run from the directory containing the intended solution file:

```powershell
dotnet build
```

### 8. Run the Main Application

Run the ASP.NET Core startup project configured in the current solution. For example, if the startup project is `Pennywise.Presentation`, use:

```powershell
dotnet run --project path/to/Pennywise.Presentation.csproj
```

Replace the example path with the actual project path in the checked-out branch.

### Reports Module: Run and Test

The independent Reports module provides the following commands when run from its project/solution directory:

```powershell
dotnet restore
dotnet build
dotnet run --project Reports-Integration.PL
dotnet test
```

The Reports API's report endpoints return HTTP 503 while the data source remains unconfigured. The health endpoint is independent of database availability.

---

## Reports API Reference

The independent Reports module describes the following endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/reports/summary` | Financial report summary. |
| `GET` | `/api/reports/monthly?year=2026` | Monthly report data for the supplied year. |
| `GET` | `/api/reports/categories?year=2026&month=11` | Category report data for the selected year and month. |
| `GET` | `/api/reports/trends?months=6` | Trends over the requested number of months. |
| `GET` | `/health` | Health check independent of database availability. |

Report requests require an authenticated HTTP user with a `NameIdentifier` or `sub` claim. The module does not configure the authentication provider itself.

**Current limitation:** Until the production data source adapter is configured and connected to Pennywise, report requests return HTTP 503. The endpoint list documents the module's API surface; it does not imply that live financial data is already connected.

---

## Development Workflow

Pennywise is developed collaboratively using Git and GitHub. Feature branches are used to keep work separated and integration is performed through Pull Requests.

### Example Branches

```text
main
├── feature/transactions
├── authentication
├── feature/budget-management
├── feature/settings-categories
└── Reports-&-Integration
```

This is an example of the development branches used during the project; the current branch list may change as work progresses.

### Example Git Workflow

```bash
# Fetch updated branch information
git fetch origin

# Switch to your target branch
git switch feature/transactions

# Update your local branch
git pull --ff-only origin feature/transactions

# Merge another remote feature branch into the current branch
git merge origin/authentication

# Push the updated target branch
git push origin feature/transactions
```

### Pull Request Guidelines

Before merging changes into the main branch:

- Ensure the code follows the existing project architecture.
- Resolve all merge conflicts carefully.
- Review modified and newly added files.
- Verify configuration and security settings.
- Build and test the affected projects.
- Confirm project references and namespaces are compatible.
- Provide a clear Pull Request description.

---

## Project Roadmap

Pennywise is continuously evolving. The following roadmap represents the project's development direction:

| Area | Development Goal |
|---|---|
| Authentication | Complete and validate authentication integration. |
| Transactions | Continue validating and enhancing transaction management. |
| Budget Management | Integrate budget planning and monitoring with the main application. |
| Categories | Complete category management integration. |
| Dashboard | Connect dashboard summaries to application data. |
| Reports | Configure the reporting data adapter and integrate authentication. |
| Security | Strengthen application security and configuration management. |
| Testing | Expand unit and integration test coverage. |
| UI/UX | Continue improving usability and responsiveness. |

---

## Team & Contributors

Pennywise is developed by **FullStack .NET — Team 4** as part of the DEPI Full Stack .NET Training Program.

### Team Leader

**Ghofran Mohamed Saad Saeed**

### Development Team

| Team Member | Contribution |
|---|---|
| Ahmed Said Khalifa Kopash | Development Team |
| Ebrahim Mohamed Ebrahim Elghazaly | Development Team |
| Mohamed Saeed Basyouni Osman | Development Team |
| Youssef Sameh Sayed Hegazy | Development Team |
| Ziad Osama Abdelaziz Elfeky | Reports module contribution and development team |

We believe effective teamwork, clear communication, and well-organized development practices are essential to building successful software.

### Project Links

- **GitHub Repository:** https://github.com/GhofranMohamed2006/Expense-Budget-Tracker
- **Main Branch:** `main`
- **Project:** Pennywise — Expense & Budget Tracker

---

## Project Background

Pennywise started as a small academic mini project. Following positive feedback from our instructor, the team decided to expand the original idea and build a more comprehensive financial management application.

This development effort places emphasis on:

- Software architecture.
- Backend and frontend development.
- Database design and integration.
- Authentication and authorization.
- Feature integration.
- Team collaboration.
- Code organization and maintainability.

The project represents the team's practical application of the concepts and technologies learned throughout the Full Stack .NET training program.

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
