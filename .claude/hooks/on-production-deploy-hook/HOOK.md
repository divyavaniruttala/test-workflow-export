---
name: "on-production-deploy-hook"
description: "Automatically trigger monitoring and alerting setup after production deployment."
---

This hook activates immediately after a production deployment event in the Demo enterprise marketplace platform. It inspects deployment actions targeting the Kubernetes-orchestrated microservices (such as Node.js and Java/Spring Boot services) and verifies that the deployment has reached the production namespace or environment.

Upon trigger, the hook performs the following actions:

- Initiates monitoring setup for all newly deployed microservices by configuring Prometheus and Grafana dashboards, ensuring that API Gateway, vendor service, and workflow service endpoints are tracked for uptime and error rates.
- Sets up alerting rules for critical business flows, including vendor onboarding and document verification, leveraging the existing Kafka event streams to monitor workflow health.
- Notifies relevant stakeholders (project managers, IT architects, and business analysts) via integrated notification channels about the deployment status and the activation of monitoring.
- Logs the deployment event and monitoring setup in the audit log for compliance and traceability, ensuring alignment with the platform's security and governance requirements.

This hook is optimized for the Demo platform's cloud-native, microservices-based architecture, and is essential for maintaining the targeted 99.9% uptime and rapid incident response for vendor management workflows.

## Trigger

Fires automatically **on lifecycle events**. No manual invocation required.
