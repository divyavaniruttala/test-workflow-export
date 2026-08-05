# Online Food Ordering App End-to-End SDLC Workflow — Claude Code Guide
A structured workflow to design, implement, and validate a secure, user-friendly online food ordering app with menu management, order tracking, responsive UI, and compliance with privacy regulations.

## Setup
1. Open Claude Code in this project by running `claude` in your repo terminal, or launch the Claude Code IDE extension.

## Available commands

| Type   | Name                                         | Invocation form                    |
|--------|----------------------------------------------|------------------------------------|
| Agent  | requirements-analyst                         | @requirements-analyst              |
| Agent  | ux-ui-design-orchestrator                    | @ux-ui-design-orchestrator         |
| Agent  | api-contract-review-orchestrator             | @api-contract-review-orchestrator  |
| Agent  | registration-login-orchestrator-agent        | @registration-login-orchestrator-agent |
| Agent  | payment-checkout-integration-orchestrator    | @payment-checkout-integration-orchestrator |
| Agent  | secure-release-validation-orchestrator       | @secure-release-validation-orchestrator |
| Skill  | requirements-gathering-skill                 | /requirements-gathering-skill      |
| Skill  | stakeholder-interview-facilitation-skill     | /stakeholder-interview-facilitation-skill |
| Skill  | acceptance-criteria-authoring-skill          | /acceptance-criteria-authoring-skill |
| Skill  | wireframe-design-skill                       | /wireframe-design-skill            |
| Skill  | user-flow-mapping-skill                      | /user-flow-mapping-skill           |
| Skill  | api-specification-authoring-skill            | /api-specification-authoring-skill |
| Skill  | data-modeling-skill                          | /data-modeling-skill               |
| Skill  | authentication-security-review-skill         | /authentication-security-review-skill |
| Skill  | payment-gateway-integration-skill            | /payment-gateway-integration-skill |
| Skill  | secure-checkout-implementation-skill         | /secure-checkout-implementation-skill |
| Skill  | transaction-error-handling-skill             | /transaction-error-handling-skill  |
| Skill  | compliance-validation-skill                  | /compliance-validation-skill       |
| Skill  | responsiveness-testing-skill                 | /responsiveness-testing-skill      |

## Workflow playbook

### Step 1: Document Functional and Non-Functional Requirements
This step gathers and documents all detailed requirements for the app, covering UI needs, secure registration/login, menu management, shopping cart, payment integration, order tracking, reviews, responsiveness, and compliance.

**Execute**
1. In Claude Code chat, type `/document-functional-and-non-functional-requirements`.
2. Invoke the requirements analyst agent by typing `@requirements-analyst`.
3. Optionally, use the available skills:
   - `/requirements-gathering-skill`
   - `/stakeholder-interview-facilitation-skill`
   - `/acceptance-criteria-authoring-skill`

```text
@requirements-analyst Please gather and document detailed requirements for the online food ordering app, including user interface needs, secure registration and login for both customers and restaurant partners, menu management, shopping cart, payment integration, order tracking, review system, responsiveness, and regulatory compliance. Capture all business objectives and engineering constraints as outlined in the project context. Use /requirements-gathering-skill, /stakeholder-interview-facilitation-skill, and /acceptance-criteria-authoring-skill as needed.
```

**Next step:** [### Step 2: Draft User Experience and Interface Design](#step-2-draft-user-experience-and-interface-design)

---

### Step 2: Draft User Experience and Interface Design
This step designs wireframes and user flows for the app, ensuring a user-friendly interface for menu browsing, order customization, cart management, and order tracking, with responsive design for mobile and desktop.

**Execute**
1. In Claude Code chat, type `/draft-user-experience-and-interface-design`.
2. Invoke the UX/UI Design Orchestrator agent by typing `@ux-ui-design-orchestrator`.
3. Use the available skills:
   - `/wireframe-design-skill`
   - `/user-flow-mapping-skill`

```text
@ux-ui-design-orchestrator Please design wireframes and user flows for the online food ordering app, ensuring a user-friendly interface for browsing menus, customizing orders, managing carts, and tracking orders. The design must be responsive for both mobile and desktop, and include flows for registration, login, and reviews. Use /wireframe-design-skill and /user-flow-mapping-skill as needed.
```

**Next step:** [### Step 3: Define API Contracts and Data Models](#step-3-define-api-contracts-and-data-models)

---

### Step 3: Define API Contracts and Data Models
This step specifies REST API contracts and data models for secure user registration, login, menu management, order processing, payment integration, review system, and notifications, ensuring compliance with privacy and security requirements.

**Execute**
1. In Claude Code chat, type `/define-api-contracts-and-data-models`.
2. Invoke the API Contract Review Orchestrator agent by typing `@api-contract-review-orchestrator`.
3. Use the available skills:
   - `/api-specification-authoring-skill`
   - `/data-modeling-skill`

```text
@api-contract-review-orchestrator Please specify the REST API contracts and data models for secure user registration, login, menu management, order processing, payment integration, review system, and notifications. Ensure all endpoints and data flows comply with privacy and security requirements. Use /api-specification-authoring-skill and /data-modeling-skill as needed.
```

**Next step:** [### Step 4: Implement Secure User Registration and Login](#step-4-implement-secure-user-registration-and-login)

---

### Step 4: Implement Secure User Registration and Login
This step develops backend and frontend components for secure registration and login for both customers and restaurant partners, including password hashing, session/token management, and role-based access control, with Azure DevOps integration.

**Execute**
1. In Claude Code chat, type `/implement-secure-user-registration-and-login`.
2. Invoke the Registration & Login Orchestrator Agent by typing `@registration-login-orchestrator-agent`.
3. Use the available skill:
   - `/authentication-security-review-skill`

```text
@registration-login-orchestrator-agent Please develop backend and frontend components for secure registration and login for both customers and restaurant partners, including password hashing, session/token management, and role-based access control. Integrate with Azure DevOps for code management and ensure compliance with data privacy regulations. Use /authentication-security-review-skill as needed.
```

**Next step:** [### Step 5: Develop Menu Management and Order Customization Features](#step-5-develop-menu-management-and-order-customization-features)

---

### Step 5: Develop Menu Management and Order Customization Features
This step builds features for restaurants to manage menu items and for customers to browse and customize orders, ensuring auditability and proper permissions.

**Execute**
1. In Claude Code chat, type `/develop-menu-management-and-order-customization-features`.

```text
Develop features for restaurants to add, edit, and remove menu items with images, descriptions, and prices, and for customers to browse, select, and customize orders. Ensure all changes are auditable and permissions are enforced per user role.
```

**Next step:** [### Step 6: Integrate Shopping Cart, Payments, and Checkout](#step-6-integrate-shopping-cart-payments-and-checkout)

---

### Step 6: Integrate Shopping Cart, Payments, and Checkout
This step implements a shopping cart and secure checkout process, integrates payment gateways, ensures PCI compliance, and connects with Azure DevOps for code versioning.

**Execute**
1. In Claude Code chat, type `/integrate-shopping-cart-payments-and-checkout`.
2. Invoke the Payment & Checkout Integration Orchestrator agent by typing `@payment-checkout-integration-orchestrator`.
3. Use the available skills:
   - `/payment-gateway-integration-skill`
   - `/secure-checkout-implementation-skill`
   - `/transaction-error-handling-skill`

```text
@payment-checkout-integration-orchestrator Please implement a shopping cart and secure checkout process supporting credit/debit cards and digital wallets. Integrate payment gateways, ensure PCI compliance, and handle transaction errors gracefully. Connect with Azure DevOps for code versioning and pull requests. Use /payment-gateway-integration-skill, /secure-checkout-implementation-skill, and /transaction-error-handling-skill as needed.
```

**Next step:** [### Step 7: Implement Real-Time Order Tracking and Notifications](#step-7-implement-real-time-order-tracking-and-notifications)

---

### Step 7: Implement Real-Time Order Tracking and Notifications
This step develops real-time order tracking for customers and order management for restaurants, including status updates and reliable push/email notifications.

**Execute**
1. In Claude Code chat, type `/implement-real-time-order-tracking-and-notifications`.

```text
Develop real-time order tracking for customers and order management for restaurants, including status updates and push/email notifications. Ensure all updates are auditable and notifications are delivered reliably across devices.
```

**Next step:** [### Step 8: Test, Review, and Validate Security, Responsiveness, and Compliance](#step-8-test-review-and-validate-security-responsiveness-and-compliance)

---

### Step 8: Test, Review, and Validate Security, Responsiveness, and Compliance
This step conducts comprehensive testing for functionality, security, responsiveness, and regulatory compliance, validating the review/rating system and privacy controls, and enforcing code review via Azure DevOps.

**Execute**
1. In Claude Code chat, type `/test-review-and-validate-security-responsiveness-and-compliance`.
2. Invoke the Secure Release Validation Orchestrator agent by typing `@secure-release-validation-orchestrator`.
3. Use the available skills:
   - `/compliance-validation-skill`
   - `/responsiveness-testing-skill`

```text
@secure-release-validation-orchestrator Please conduct comprehensive testing for functionality, security, responsiveness, and regulatory compliance. Validate review and rating system, data privacy controls, and ensure the app meets all business and engineering objectives. Use Azure DevOps for test management and code review enforcement. Use /compliance-validation-skill and /responsiveness-testing-skill as needed.
```

**Workflow complete.**

## Coding standards
- No coding guidelines are specified for this workflow. (Bodies are auto-loaded by Claude Code if present.)

## Project context
See `.frontier/project-context.md` for governing project context and `.frontier/docs/` for private documentation.