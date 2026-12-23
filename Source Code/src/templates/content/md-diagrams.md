# Diagram Examples

Mermaid diagrams are written as code and drawn in the preview. Edit the examples below.

## Flowchart

Figure 1. Stages of a study.

```mermaid
flowchart TD
    Question[Research question] --> Design[Study design]
    Design --> Data[Data collection]
    Data --> Analysis[Analysis]
    Analysis --> Report[Report]
    Analysis -->|inconclusive| Design
```

## Sequence Diagram

Figure 2. Order of steps in peer review.

```mermaid
sequenceDiagram
    Author->>Editor: Submit manuscript
    Editor->>Reviewer: Request review
    Reviewer-->>Editor: Report
    Editor-->>Author: Decision
```

## Gantt Chart

Figure 3. Project schedule.

```mermaid
gantt
    title Schedule
    dateFormat YYYY-MM-DD
    section Study
    Literature review :a1, 2027-01-04, 30d
    Data collection   :a2, after a1, 45d
    Writing           :a3, after a2, 30d
```
