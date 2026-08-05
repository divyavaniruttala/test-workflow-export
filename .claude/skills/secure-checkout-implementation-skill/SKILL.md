---
name: "secure-checkout-implementation-skill"
description: "Use when the user asks to implement a secure, PCI-compliant checkout process for an online food ordering app. Triggers on: shopping cart integration, payment gateway setup, secure checkout. Handles..."
user-invocable: true
---

> Project context: see `.frontier/project-context.md` for overall project background.

1. Review the app's shopping cart and checkout requirements, confirming support for credit/debit cards and digital wallets (e.g., Stripe, PayPal).
2. Design the checkout UI/UX using a frontend framework such as React or Angular. Ensure clear itemization, price breakdown, and input fields for payment and delivery details.
3. Implement secure data handling on the frontend: never store card data locally, use HTTPS, and leverage payment gateway SDKs (e.g., Stripe Elements or PayPal JS SDK) to tokenize sensitive information.
4. On the backend (Node.js/Express or Django recommended), set up endpoints to receive payment tokens and order details. Do not process raw card data server-side.
5. Integrate with the chosen payment gateway's API. Example (Node.js/Express + Stripe):
   ```js
   // POST /api/checkout
   const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
   app.post('/api/checkout', async (req, res) => {
     try {
       const { paymentMethodId, amount, currency } = req.body;
       const paymentIntent = await stripe.paymentIntents.create({
         amount,
         currency,
         payment_method: paymentMethodId,
         confirmation_method: 'manual',
         confirm: true,
       });
       res.send({ success: true, paymentIntentId: paymentIntent.id });
     } catch (err) {
       res.status(400).send({ error: err.message });
     }
   });
   ```
6. Ensure PCI compliance by using gateway-hosted fields, never storing or logging card data, and completing a Self-Assessment Questionnaire (SAQ) as required.
7. Implement robust error handling: display user-friendly messages for failed transactions, expired cards, or declined payments. Log errors server-side without exposing sensitive details.
8. Add support for digital wallets (e.g., Apple Pay, Google Pay) via the payment gateway's SDK, ensuring device/browser compatibility.
9. On successful payment, create the order in your database and trigger order confirmation notifications (email/SMS/push).
10. Write unit and integration tests for the checkout flow, mocking payment gateway responses. Achieve at least 80% test coverage.
11. Commit code changes to your Azure DevOps repository. Example:
    - Create a feature branch: `git checkout -b feature/secure-checkout`
    - Commit and push changes: `git add . && git commit -m "Implement secure checkout" && git push origin feature/secure-checkout`
    - Open a pull request in Azure DevOps for code review.
12. Run CI pipelines to verify tests and linting pass before requesting human approval for merge.
13. After approval, merge the pull request and monitor transactions in the payment gateway dashboard for anomalies.

## Project Context Adaptations

### Alignment with Project Workflow

- This skill is directly mapped to the "Integrate Shopping Cart, Payments, and Checkout" step of the Online Food Ordering App End-to-End SDLC Workflow.
- Ensure the checkout implementation supports both credit/debit cards and digital wallets, as required by the workflow step goal.

### Privacy and Compliance Considerations

- In addition to PCI compliance, review and adhere to relevant privacy regulations as outlined in the workflow goal (e.g., GDPR or local equivalents if applicable).
- Clearly document data flows and ensure that no personally identifiable information (PII) is unnecessarily stored or transmitted.

### Menu Management and Order Tracking Integration

- After successful payment and order creation, ensure the order tracking module is updated so users can monitor their order status in real-time.
- Integrate checkout completion with the menu management system to update item availability if inventory is tracked.

### Responsive UI/UX

- Design the checkout UI to be fully responsive, supporting both desktop and mobile devices, in line with the workflow's emphasis on a responsive user interface.
- Test the checkout flow on multiple device types and browsers to ensure consistent user experience.

### Azure DevOps Integration

- Follow the project's standard process for code versioning and pull requests using Azure DevOps, as described in the workflow step.
- Reference the project's CI pipeline configuration to ensure that all new code related to checkout passes automated tests and linting checks before merge.

### Error Handling and Monitoring

- Implement transaction error handling that aligns with the workflow's requirement to handle errors gracefully, providing clear feedback to the user and actionable logs for developers.
- After deployment, monitor transaction logs and payment gateway dashboards for anomalies, and set up alerts for repeated failures or suspicious activity.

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
