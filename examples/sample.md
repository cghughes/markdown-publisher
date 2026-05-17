# Sample Markdown Publisher Document

This sample document is used by the quickstart and automated tests.

```mermaid
flowchart TD
    A[Draft markdown] --> B[Preview locally]
    B --> C[Export document]
```

## Second Diagram

```mermaid
sequenceDiagram
    participant Author
    participant Preview
    Author->>Preview: Save markdown file
    Preview-->>Author: Refresh rendered document
```
