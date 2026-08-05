---
name: "transaction-error-handling-skill"
description: "Use when the user asks to handle payment transaction errors, provide clear user feedback, or ensure auditability in an online food ordering app. Triggers on: payment failure, checkout error,..."
user-invocable: true
---

> Project context: see `.frontier/project-context.md` for overall project background.

1. Detect payment transaction errors by capturing the response from your payment gateway integration (e.g., Stripe, PayPal) within your FastAPI backend. Check for error codes or failure statuses in the response object.
2. Classify the error type using the gateway's documentation (e.g., card declined, insufficient funds, network error, authentication failure). Map each error code to a user-friendly message and an internal error category.
3. Provide clear, actionable feedback to the user via the frontend (React Native, Angular, or web). Display concise messages such as "Payment declined: please check your card details or try another method" or "Network error: please retry in a moment."
4. Log all transaction errors with full context (user ID, order ID, error code, timestamp, request/response payloads) to your audit trail (e.g., Azure Application Insights, or a secure logging service). Ensure logs do not contain sensitive payment data (PCI DSS compliance).
5. Support retry logic: for transient errors (e.g., network issues), prompt the user to retry the payment. For persistent errors (e.g., card declined), allow the user to select a different payment method.
6. Escalate unresolved or suspicious errors by triggering an alert or creating a support ticket in Azure DevOps. Example: use the Azure DevOps API to create a work item with error details for manual review.
7. Example invocation: After a failed payment attempt with Stripe, call your FastAPI endpoint `/api/payments/retry` with the order ID and user context. If the error persists, automatically create a DevOps work item:  
   ```
   POST /api/devops/create-work-item
   {
     "title": "Payment Failure: Order 12345",
     "description": "User 67890 experienced repeated payment failures. Last error: 'card_declined'."
   }
   ```
8. Review all logged errors and DevOps tickets regularly to identify systemic issues and improve user experience and reliability.

## Project Context Adaptations

### Alignment with End-to-End SDLC Workflow

- Ensure transaction error handling is implemented as part of the "Integrate Shopping Cart, Payments, and Checkout" workflow step.
- Emphasize PCI compliance throughout error handling, especially in logging and user messaging, as mandated by the workflow goal.
- Integrate error handling logic with the payment gateways selected for the project (e.g., support for both credit/debit cards and digital wallets).

### Azure DevOps Integration

- When escalating unresolved or suspicious payment errors, use Azure DevOps for both alerting and tracking:
  - Automatically create work items in Azure DevOps for persistent or repeated transaction failures.
  - Include order ID, user ID, error type, and relevant (non-sensitive) payload details in the work item description to facilitate efficient triage and resolution.
  - Reference the workflow’s requirement to connect with Azure DevOps for code versioning and pull requests, ensuring traceability from error detection through to resolution.

### Privacy and Compliance

- All error logging and escalation must strictly avoid capturing or transmitting sensitive payment information, in line with PCI DSS and the project's privacy regulation compliance goals.
- Regularly review error logs and DevOps tickets as part of the SDLC to identify trends, improve reliability, and maintain compliance.

### User Experience Considerations

- Ensure user-facing error messages are consistent with the app’s responsive UI guidelines and provide actionable next steps, such as retrying payment or choosing an alternative method.
- For digital wallet errors, provide wallet-specific guidance where possible (e.g., "Apple Pay unavailable, please try another payment method").

## Knowledge Resources

### React Frontend Patterns

- **React Component Architecture Standard** — `.frontier/knowledge-base/knowledge-packs/React-Frontend-Patterns/React-Component-Architecture-Standard.md`
- **State Management Patterns** — `.frontier/knowledge-base/knowledge-packs/React-Frontend-Patterns/State-Management-Patterns.md`
- **React Performance Optimisation Guide** — `.frontier/knowledge-base/knowledge-packs/React-Frontend-Patterns/React-Performance-Optimisation-Guide.md`

### Standalone Knowledge Assets

- **REST API Design Guidelines** — `.frontier/knowledge-base/standalone/REST-API-Design-Guidelines.md`

Target: $ARGUMENTS



## Integration Actions (MANDATORY)

Only the capabilities listed below are enabled on connected integrations. Call the specified MCP tool for each artifact this skill produces — do not leave it only in a local file:

- **Azure DevOps** (`create_work_item`) — for every work item, task, user story, or epic this skill produces, call `create_work_item` via the Azure DevOps MCP. Set `work_item_type` to User Story / Task / Epic / Bug.
- **Azure DevOps** (`create_iteration`, `list_iterations`) — use these when organising work into sprints/iterations.
- **Azure DevOps** (`create_pull_request`) — when pushing code changes, call `create_pull_request` via the Azure DevOps MCP.
