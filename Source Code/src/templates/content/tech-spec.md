# Technical Specification: [System Name]

**Author**: Name  
**Status**: Draft  
**Target Delivery**: Date  

---

## 1. Summary
Provide a high-level overview of the proposed architecture, problem statement, and requirements.

## 2. Architecture Diagram

```mermaid
flowchart TD
    Client["Client App"] --> Gateway["API Gateway"]
    Gateway --> Auth["Authentication"]
    Gateway --> Core["Core Engine"]
    Core --> DB[("PostgreSQL")]
```

## 3. Data Schema & Contracts

| Field | Type | Description | Required |
| :--- | :--- | :--- | :---: |
| `id` | UUID | Unique resource identifier | Yes |
| `name` | String | Display name | Yes |
| `status` | Enum | Operational state (`active`, `pending`) | Yes |
