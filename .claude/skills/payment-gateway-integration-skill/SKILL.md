---
name: "payment-gateway-integration-skill"
description: "Use when the user asks to integrate payment gateway(s) into the application. Triggers on: payment gateway integration, checkout payment, secure transaction handling. Handles step-by-step..."
user-invocable: true
---

> Project context: see `.frontier/project-context.md` for overall project background.

1. Choose and register with a payment gateway provider (e.g., Stripe, PayPal) that supports your region and required payment methods (credit/debit cards, digital wallets).
2. Obtain API credentials (publishable key, secret key, or OAuth tokens) from the payment provider's developer dashboard.
3. Install the official SDK for your backend technology (e.g., `stripe` for Node.js or Python, `paypal-rest-sdk` for Node.js) and any frontend libraries as needed.
   - Example for Node.js: `npm install stripe`
   - Example for Python: `pip install stripe`
4. Configure your backend to securely store and access payment credentials using environment variables or a secrets manager. Never hardcode secrets.
5. Implement the payment intent or order creation endpoint in your backend (e.g., using Express.js or Django REST Framework). This endpoint should:
   - Validate the shopping cart and user session.
   - Create a payment intent/order with the payment gateway API.
   - Return the client secret or approval URL to the frontend.
   - Example (Node.js/Express with Stripe):
     ```js
     const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
     app.post('/api/create-payment-intent', async (req, res) => {
       const { amount, currency } = req.body;
       const paymentIntent = await stripe.paymentIntents.create({ amount, currency });
       res.send({ clientSecret: paymentIntent.client_secret });
     });
     ```
6. On the frontend (e.g., React, Angular, or Vue), integrate the payment gateway's UI components (e.g., Stripe Elements, PayPal Buttons) to collect payment details securely and confirm the payment using the client secret or approval URL.
   - Example (Stripe Elements in React):
     ```js
     const {error, paymentIntent} = await stripe.confirmCardPayment(clientSecret, {
       payment_method: { card: cardElement }
     });
     ```
7. Handle payment success and failure states in the frontend, displaying clear feedback to the user. On success, trigger order confirmation logic and clear the shopping cart.
8. Implement webhook handling in your backend to listen for payment events (e.g., `payment_intent.succeeded`, `payment_intent.failed`) and update order status accordingly.
   - Example (Stripe webhook endpoint):
     ```js
 app.post('', bodyParser.raw({type: 'application/json'}), (req, res) => {
       const event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], endpointSecret);
       // Handle event types here
     });
     ```
9. Ensure PCI DSS compliance by never storing raw card data on your servers and using only gateway-provided UI components for card entry.
10. Test the full payment flow using the gateway's sandbox/test credentials and cards. Simulate common errors (insufficient funds, declined cards) to verify error handling.
11. Commit your integration code to your Azure DevOps repository, referencing the relevant work item. Open a pull request for code review before merging.

## Project Context Adaptations

### Online Food Ordering App Considerations

- The payment gateway integration is part of the "Integrate Shopping Cart, Payments, and Checkout" workflow step. Ensure the payment flow is tightly coupled with the shopping cart and order management modules.
- Support for both credit/debit cards and digital wallets is required. When selecting a payment gateway, verify support for the most popular wallets in your target region (e.g., Apple Pay, Google Pay).
- The checkout process should provide a seamless, user-friendly experience, minimizing friction and supporting mobile responsiveness.

### Error Handling and User Experience

- Implement clear, actionable error messages for payment failures (e.g., insufficient funds, card declined) to guide users through retrying or selecting alternative payment methods.
- On payment success, automatically trigger order confirmation, update order status in the order tracking system, and clear the user's shopping cart.

### Compliance and Security

- Adhere strictly to PCI DSS requirements by using only gateway-provided UI components for card entry and never storing sensitive card data.
- Ensure all payment-related endpoints are protected and validate user sessions before processing payments.
- Test payment flows using both success and failure scenarios, as well as edge cases relevant to food ordering (e.g., cart changes during checkout).

### Azure DevOps Integration

- All payment gateway integration code should be committed to the Azure DevOps repository, referencing the specific work item for traceability.

### Responsive UI

- Payment UI components (e.g., Stripe Elements, PayPal Buttons) must be integrated into the responsive checkout page, ensuring usability across devices (desktop, tablet, mobile).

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
