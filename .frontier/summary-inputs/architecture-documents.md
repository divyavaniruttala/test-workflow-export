# Architecture Documents

### Architecture_Document

## Architecture Overview
The system is designed as a microservices architecture, with an API Gateway routing requests to dedicated services for authentication, vendor management, workflows, marketplace operations, and notifications. The core design goal is to ensure modularity, scalability, and clear separation of concerns, with each service responsible for a distinct business domain. Primary constraints include strong service boundaries, stateless service design, and centralized authentication and authorization.

## Components & Responsibilities

| Component           | Responsibility                                         | Technology         |
|---------------------|-------------------------------------------------------|--------------------|
| API Gateway         | Request routing, aggregation, and entry point          | Node.js            |
| Auth Service        | Authentication (OAuth2/OIDC), JWT issuance, RBAC       | Java/Spring Boot   |
| Vendor Service      | Vendor data management and business logic              | Java/Spring Boot   |
| Workflow Service    | Workflow orchestration and state management            | Java/Spring Boot   |
| Marketplace Service | Marketplace operations and listings                    | Java/Spring Boot   |
| Notification Service| Sending notifications (email, SMS, etc.)               | Node.js            |

## Technology Stack

| Layer         | Technology      | Version      |
|---------------|----------------|--------------|
| Frontend      | React          | (unspecified)|
| Backend       | Node.js, Java/Spring Boot | (unspecified)|
| Database      | PostgreSQL     | (unspecified)|
| Cache         | Redis          | (unspecified)|
| Message Queue | Kafka          | (unspecified)|
| Infrastructure| Docker, Kubernetes | (unspecified)|
| Observability | Centralized logging, monitoring | (unspecified)|

## Data Flow & Integration

- Data enters through the API Gateway, which forwards requests to the appropriate backend service (Auth, Vendor, Workflow, Marketplace, Notification).
- Services communicate asynchronously via Kafka for event-driven interactions (e.g., notifications, workflow triggers).
- PostgreSQL is used by services for persistent data storage; Redis is used for caching.
- Notification Service sends outbound communications (email/SMS) via external providers (protocols not specified).
- Key data entities:
  - User identities and tokens (Auth Service)
  - Vendor profiles and records (Vendor Service)
  - Workflow definitions and instances (Workflow Service)
  - Marketplace listings and transactions (Marketplace Service)
  - Notification logs and delivery status (Notification Service)

## Key Architectural Decisions

- **Microservices architecture with API Gateway** — Enables independent deployment, scaling, and clear separation of business domains.
- **OAuth2/OIDC with JWT for authentication** — Ensures secure, stateless authentication across services.
- **RBAC for authorization** — Centralized, role-based access control for consistent authorization checks.
- **Kafka for inter-service communication** — Decouples services and supports event-driven workflows.
- **Docker and Kubernetes for deployment** — Standardizes packaging and orchestration for scalability and reliability.
- **Centralized logging and monitoring** — Facilitates observability and troubleshooting across distributed services.

## Security & Compliance Constraints

- OAuth2/OIDC for authentication; JWT tokens for stateless session management.
- Role-Based Access Control (RBAC) enforced across services.
- Audit logging required for security and compliance.

## Known Constraints & Risks

- All services must be stateless to support scaling and orchestration on Kubernetes.
- System must be compatible with containerization (Docker) and orchestration (Kubernetes) environments.