# HL7 FHIR Integration Standard

# HL7 FHIR Integration Standard

## Overview
FHIR R4 is the mandatory interoperability standard for all new healthcare API integrations.

## Core FHIR Resources
| Resource | Use Case |
|----------|----------|
| Patient | Master patient index, demographics |
| Observation | Vitals, lab results, clinical measurements |
| Condition | Diagnoses, problem list |
| MedicationRequest | Prescriptions, medication orders |
| DiagnosticReport | Radiology, pathology reports |

## API Design Rules
- All FHIR endpoints under `/fhir/r4/` base path
- Support JSON format (`application/fhir+json`) as primary; XML optional
- Implement SMART on FHIR for OAuth 2.0 authentication
- Pagination via `_count` and `_page`; max page size 100
- Validate all resources against official FHIR R4 profiles in CI
