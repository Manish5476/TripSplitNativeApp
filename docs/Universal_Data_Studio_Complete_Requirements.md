# Universal Data Studio — Complete Requirements & Architecture

## 1. Product Definition

Universal Data Studio is a **schema-aware, multi-source, rule-driven Excel automation platform**.

It is not only an Excel editor. Its purpose is to let users:

- connect to approved enterprise data sources,
- inspect schemas,
- define relationships,
- create filters and parameters,
- visually design complete Excel workbooks,
- configure any individual cell with a data/calculation rule,
- define repeating rows and master/detail sections,
- save the workbook as a reusable template,
- provide fresh data and runtime inputs later,
- automatically generate the complete Excel report,
- and eventually upload an Excel template + JSON/schema and have the system automatically suggest the required mappings.

The same internal template/runtime model must support both manual and automatic report creation.

---

## 2. Business Problem

The company stores business information in SQL tables and other data sources.

Typical tables include:

- Customers
- Orders
- Order Items
- Products
- Product Cost
- Payments
- Employees
- Vendors
- Inventory
- Projects
- Invoices
- Other business-specific tables

The current/manual process often requires people to:

1. fetch data,
2. filter records,
3. join related tables,
4. copy data into Excel,
5. apply formulas,
6. repeat rows,
7. calculate totals,
8. format the workbook,
9. prepare customer-specific reports,
10. repeat the same work every month.

The target is to convert this into a reusable automated pipeline.

```text
Enterprise Data
      ↓
Schema Discovery
      ↓
Data Model
      ↓
Relationships
      ↓
Query / Filters
      ↓
Excel Template
      ↓
Cell / Row Rules
      ↓
Report Runtime
      ↓
Workbook
      ↓
XLSX
```

---

## 3. Main User Modes

### 3.1 Manual Designer Mode

```text
Connect Data
    ↓
Explore Schema
    ↓
Create Relationships
    ↓
Build Query / Filters
    ↓
Create Workbook Template
    ↓
Design Excel
    ↓
Map Cells
    ↓
Configure Repeaters
    ↓
Preview
    ↓
Validate
    ↓
Save / Publish Template
    ↓
Generate Excel
```

### 3.2 Automatic Mode

The user provides:

```text
Excel Template
+
JSON / CSV / API Data / Schema
```

The system should:

```text
Analyze Excel
    +
Analyze Data
    ↓
Detect Schema
    ↓
Detect Relationships
    ↓
Detect Headers
    ↓
Suggest Field Mappings
    ↓
Detect Formulas
    ↓
Detect Repeating Rows
    ↓
Detect Parameters / Filters
    ↓
Validate
    ↓
Show Confidence
    ↓
User Review
    ↓
Save Template Definition
    ↓
Generate Report
```

Automatic mapping must be confidence-based and must not silently make uncertain business-critical mappings.

---

# 4. Data Sources

## Required Initial Test Sources

The development environment should contain around 10 representative sources/entities so the product can be tested with realistic combinations.

Examples:

1. Customers
2. Orders
3. Order Items
4. Products
5. Payments
6. Employees
7. Vendors
8. Inventory
9. Projects
10. Invoices

## Future Connectors

The architecture should support:

- SQL Server
- PostgreSQL
- Oracle
- REST APIs
- CSV
- JSON
- Excel
- ERP systems
- CRM systems
- Internal company APIs
- Mock/Test data

All sources should be normalized into a common runtime representation.

---

# 5. Central Data Source Registry

There must be one canonical registry.

It should be used by:

- Data Sources page
- Data Source detail
- Data Model
- Relationships
- Query Builder
- Template Builder
- Studio
- Cell Rule Builder
- Report Runtime
- Automatic Mapping

Avoid separate representations where possible.

Target:

```text
SQL / REST / JSON / CSV / Mock
          ↓
Source Adapter / Normalizer
          ↓
Canonical Data Source
          ↓
Central Registry
          ↓
Data Model / Runtime
```

A source should contain:

- id
- name
- description
- kind/type
- connection label
- status
- entities
- aliases
- createdAt
- updatedAt
- error information where needed

---

# 6. Schema Discovery

When a production SQL source is connected, the platform should discover:

- tables/entities
- columns/fields
- data types
- primary keys
- foreign keys
- nullable state
- descriptions when available
- indexes when useful
- relationships
- row/record counts where supported

Example:

```text
Customer
 ├── CustomerId
 ├── CustomerCode
 ├── CustomerName
 ├── City
 ├── State
 ├── Phone
 └── Email

Order
 ├── OrderId
 ├── CustomerId
 ├── OrderDate
 ├── Status
 └── SalesPersonId

OrderItem
 ├── OrderItemId
 ├── OrderId
 ├── ProductId
 ├── Quantity
 ├── Rate
 ├── Discount
 └── Tax

Product
 ├── ProductId
 ├── ProductName
 ├── Category
 ├── CostPrice
 └── SellingPrice
```

---

# 7. Semantic Data Model

Templates should not depend directly on raw SQL implementation details.

The system should expose canonical business concepts.

Example:

```text
Customer.CustomerName
        ↓
Canonical field:
Customer.Name
        ↓
Aliases:
Customer
Client
Party
Buyer
Grahak
Customer Name
Client Name
```

This allows an Excel header such as:

```text
Grahak Name
```

to resolve to:

```text
Customer.CustomerName
```

---

# 8. Semantic Aliases

Source, entity, and field metadata should support aliases.

Examples:

```text
Customer
Client
Party
Buyer
Grahak
```

may refer to the same business entity.

Examples:

```text
Customer Name
Client Name
Party Name
Grahak Name
Customer Full Name
```

may refer to:

```text
Customer.CustomerName
```

Approved mappings can later improve automatic matching.

---

# 9. Data Model Types

A canonical field model should support:

- string
- number
- boolean
- date
- datetime
- currency
- unknown

Each field should expose:

- id
- sourceId
- entityId
- name
- label
- description
- type
- nullable
- primaryKey
- foreignKey
- aliases
- searchable
- sortable
- filterable

---

# 10. Relationships / Joins

Users must be able to define relationships between entities.

Examples:

```text
Customers.CustomerId
        ↓
Orders.CustomerId
```

```text
Orders.OrderId
        ↓
OrderItems.OrderId
```

```text
OrderItems.ProductId
        ↓
Products.ProductId
```

```text
Orders.OrderId
        ↓
Payments.OrderId
```

Relationship metadata should include:

- relationship id
- name
- source sourceId
- source entityId
- source fieldId
- target sourceId
- target entityId
- target fieldId
- relationship type
- bidirectional flag
- description

Supported types:

- one-to-one
- one-to-many
- many-to-one
- many-to-many

---

# 11. Relationship Graph

Relationships should form a graph that can be traversed by the report engine.

Example:

```text
Customer
   │
   ▼
Order
   │
   ▼
OrderItem
   │
   ▼
Product
```

The engine must be able to find paths for lookup and query execution.

Example:

```text
OrderItem.ProductId
      ↓
Product.ProductId
      ↓
Product.ProductName
```

---

# 12. Query Builder

A visual query builder is required.

Users should be able to select:

- source
- entity
- fields
- relationships
- joins
- filters
- parameters
- sorting
- grouping
- aggregations

The UI should avoid requiring users to write SQL.

Example:

```text
Source:
Orders

Customer
  Equals
  [ Customer ]

Order Date
  Between
  [ From ] [ To ]

Status
  In
  [ Delivered, Pending ]

Amount
  Greater Than
  [ 100000 ]
```

The result should be stored as a safe query definition.

---

# 13. Filters

Supported operators:

- equals
- not equals
- contains
- starts with
- ends with
- greater than
- greater than or equal
- less than
- less than or equal
- between
- in
- not in
- is null
- is not null

Logical operators:

- AND
- OR
- nested conditions

Example:

```text
Customer = ABC
AND
OrderDate >= 01-Aug-2026
AND
OrderDate <= 31-Aug-2026
AND
Status = Delivered
```

Filters should preferably be applied server-side for large datasets.

---

# 14. Runtime Parameters

Templates should define parameters such as:

- Customer
- From Date
- To Date
- Status
- City
- Product Category
- Sales Person
- Project
- Vendor

Parameter types:

- text
- number
- date
- datetime
- boolean
- select
- multiselect

Parameter metadata should include:

- id
- name
- label
- type
- required
- default value
- options
- description
- validation

---

# 15. Workbook Designer / Studio

The Studio is the central visual workspace.

It should behave like a professional spreadsheet editor.

Required concepts:

- multi-sheet workbook
- cell selection
- formula bar
- row/column management
- editing
- formatting
- sheet tabs
- sheet rename
- sheet ordering
- column widths
- row heights
- number formats
- currency formats
- date formats
- borders
- merge support where appropriate
- freeze panes where supported
- print settings where appropriate

The current frontend direction is:

- Next.js
- React
- TypeScript
- Tailwind
- Univer
- Zustand

Univer should provide spreadsheet interaction and rendering, while the platform owns business/report semantics.

---

# 16. Workbook Model

A workbook contains:

```text
Workbook
 ├── Sheets
 │    ├── Sheet 1
 │    │    ├── Cells
 │    │    ├── Sections
 │    │    └── Repeaters
 │    └── Sheet 2
 ├── Parameters
 ├── Filters
 ├── Data Model References
 └── Version
```

Workbook configuration should persist.

---

# 17. Cell as a First-Class Object

A cell is more than a value.

It represents:

> What should this cell display or calculate when the report runs?

Cell metadata should include:

- template id
- sheet id
- cell address
- rule type
- rule definition
- dependencies
- formatting metadata
- runtime value where needed
- timestamps

---

# 18. Universal Cell Rule Types

Minimum required rule types:

1. Static
2. Source
3. Lookup
4. Formula
5. Aggregate
6. Conditional

Future rule types:

7. Custom expression
8. Parameter reference
9. Cross-sheet reference
10. Text transformation
11. Date transformation
12. Advanced query result
13. Custom functions

---

# 19. Static Cell

Example:

```text
A1 = Customer Order Report
```

This is literal template content.

---

# 20. Source Cell Binding

A cell directly references a source/entity/field.

Example:

```text
A8
→ Orders
→ Orders
→ OrderId
```

Runtime:

```text
A8 = ORD001
```

---

# 21. Lookup Cell Binding

Lookup follows relationships.

Example:

```text
OrderItem.ProductId
        ↓
Product.ProductId
        ↓
Product.ProductName
```

The current row should provide the lookup context.

The engine should support multi-step relationships where needed.

---

# 22. Formula Cell

Cells can reference other cells.

Examples:

```text
=C8*D8
```

```text
=E8-F8
```

```text
=SUM(C8:D8)
```

```text
=IF(E8>100000,"High","Normal")
```

Dependencies must be tracked.

Example:

```text
F8 = C8-D8

Depends on:
C8
D8
```

---

# 23. Formula Engine

Initial support:

- arithmetic
- cell references
- IF
- SUM
- COUNT
- AVERAGE
- MIN
- MAX

Future support should include more Excel-compatible functions such as:

- AND
- OR
- NOT
- IFERROR
- ROUND
- SUMIF
- SUMIFS
- COUNTIF
- COUNTIFS
- text functions
- date functions
- statistical functions
- financial functions
- lookup-like functions

Formula evaluation must be implemented safely, not via arbitrary executable code.

---

# 24. Aggregate Cells

Aggregate cells calculate across source records.

Examples:

```text
SUM(Orders.Amount)
```

```text
COUNT(Orders)
```

```text
AVG(Orders.Amount)
```

```text
MIN(Orders.Amount)
```

```text
MAX(Orders.Amount)
```

Aggregates should optionally operate inside relationship and filter context.

Example:

```text
SUM(Invoices.Amount)
WHERE
Invoice.ProjectId = CurrentProject.ProjectId
```

---

# 25. Conditional Cells

Example:

```text
Condition:
E8

Operator:
Greater Than

Compare:
0

True:
Over Budget

False:
Within Budget
```

Equivalent:

```text
IF(E8 > 0, "Over Budget", "Within Budget")
```

---

# 26. Dependency Graph

The system must build a graph from formulas and conditions.

Example:

```text
C8 → source
D8 → source

E8 → C8, D8

F8 → E8
```

Requirements:

- extract dependencies
- normalize references
- build graph
- detect circular references
- determine evaluation order
- evaluate dependencies first

Circular references must result in explicit validation errors.

---

# 27. Repeating Rows

A template row must be able to repeat over source records.

Example:

```text
Detail Row:
8

Repeat For:
Orders
```

The engine generates:

```text
Row 8  → record 1
Row 9  → record 2
Row 10 → record 3
Row 11 → record 4
```

Rules defined on the template row should automatically apply to each generated row.

---

# 28. Repeating Row Example

Template:

```text
A8 = Order ID
B8 = Order Date
C8 = Quantity
D8 = Rate
E8 = Total
```

Rules:

```text
A8 → Orders.OrderId
B8 → Orders.OrderDate
C8 → OrderItems.Quantity
D8 → OrderItems.Rate
E8 → =C8*D8
```

Generated output:

```text
ORD001 | 01-Aug-2026 | 5 | 1000 | 5000
ORD002 | 05-Aug-2026 | 3 | 2000 | 6000
ORD003 | 12-Aug-2026 | 2 | 1500 | 3000
```

---

# 29. Master / Detail Reports

The platform should support nested contexts.

Example:

```text
Customer
   ↓
Orders
   ↓
Order Items
   ↓
Products
```

Output:

```text
Customer: ABC Industries

Order: ORD001

Product       Qty    Rate     Total
Laptop        2      50000    100000
Mouse         5      1000       5000

Order Total: 105000


Order: ORD002

Product       Qty    Rate     Total
Monitor       4      15000     60000

Order Total: 60000

Customer Total: 165000
```

Nested repeaters should be supported.

---

# 30. Runtime Context

The runtime should contain:

- data sources
- entities
- relationships
- parameters
- filters
- current record
- parent record
- template definition
- workbook definition
- variables
- execution metadata

Conceptually:

```text
ReportTemplate
      +
RuntimeContext
      ↓
Query Planner
      ↓
Data Retrieval
      ↓
Rule Evaluation
      ↓
Workbook Renderer
```

---

# 31. Report Execution Engine

The report execution process should be:

1. Load template.
2. Load template definition.
3. Load data model.
4. Resolve parameters.
5. Apply filters.
6. Build query plan.
7. Fetch required data.
8. Resolve relationships.
9. Build parent/child contexts.
10. Expand repeating rows.
11. Evaluate source rules.
12. Evaluate lookup rules.
13. Evaluate formulas.
14. Evaluate aggregates.
15. Evaluate conditions.
16. Validate results.
17. Populate workbook.
18. Return generated workbook/report metadata.

---

# 32. Query Planning

The system should fetch only the data required by the report.

It should derive required data from:

- cell bindings
- row repeaters
- relationship paths
- filters
- aggregates
- parameters
- report sections

Avoid loading full company tables into the browser.

---

# 33. Server-Side Execution

Production SQL access should happen through the .NET backend.

Browser:

```text
Frontend
   ↓
API
```

Backend:

```text
ASP.NET Core
   ↓
SQL Server
```

Do not expose production SQL credentials or direct database access to the client.

---

# 34. Workbook Population

Generate should not only calculate data.

It must physically populate the workbook.

Example:

```text
Rule:
A8 → Orders.OrderId
```

If records are:

```text
ORD001
ORD002
ORD003
```

the workbook must contain:

```text
A8 = ORD001
A9 = ORD002
A10 = ORD003
```

Similarly:

```text
E8 = C8*D8
```

must produce the corresponding value/formula for each generated row.

---

# 35. Workbook Formatting

Generated Excel should preserve template formatting as much as supported.

Required categories:

- fonts
- borders
- fill styles
- number formats
- currency
- dates
- merged cells
- row heights
- column widths
- freeze panes
- hidden rows/columns where supported
- print areas/settings where supported
- charts where supported

---

# 36. Excel Export

Primary format:

```text
.xlsx
```

Generated workbook must be a normal Excel workbook that can be opened independently.

Potential future formats:

- PDF
- CSV

---

# 37. Template Definition

The reusable template definition should store report intent.

It should contain:

```text
Template
 ├── Workbook
 ├── Sheets
 ├── Sections
 ├── Parameters
 ├── Filters
 ├── Row Repeaters
 ├── Relationships Used
 ├── Cell Bindings
 ├── Formulas
 ├── Aggregates
 ├── Conditions
 ├── Formatting
 └── Version
```

The template should store rules, not generated business data.

---

# 38. Template Versioning

Templates should support:

- draft
- published
- archived
- version history
- duplicate/clone
- restore

Example:

```text
Customer Report
v1
v2
v3
```

Generated reports should record the exact template version used.

---

# 39. Template Validation

Before publishing or generating:

Check for:

- missing source
- missing entity
- missing field
- invalid relationship
- broken relationship path
- invalid filter
- missing parameter
- formula errors
- circular references
- invalid repeater
- invalid data types
- conflicting mappings

Example:

```text
Template validation failed

Cell C8:
Products.Cost does not exist.

Cell F8:
depends on invalid C8.
```

---

# 40. Report Preview

Preview should show:

- generated rows
- actual values
- lookup results
- formulas
- aggregate results
- filter results
- mapping status
- errors/warnings

It should be possible to preview without exporting.

---

# 41. Mapping Summary

Templates should provide an audit-friendly summary:

```text
Cell    Rule         Configuration

A8      Source       Orders.OrderId
B8      Source       Orders.OrderDate
C8      Lookup       Products.ProductName
D8      Source       OrderItems.Quantity
E8      Source       OrderItems.Rate
F8      Formula      =D8*E8
G8      Conditional  IF(F8>100000,...)
```

---

# 42. Cell Rule Builder UX

When a user selects a cell:

```text
Cell:
F8

What should this cell do?

[ Source ]
[ Lookup ]
[ Formula ]
[ Aggregate ]
[ Conditional ]
[ Static ]
```

The panel then exposes the appropriate configuration.

It should show:

- selected source/entity/field
- relationship
- formula
- aggregate
- condition
- dependencies
- preview
- validation
- saved state

---

# 43. Important Cell Context Requirement

The system must support current-row semantics.

For example:

```text
Current row:
OrderItem #17
```

and:

```text
ProductName
```

should resolve against the product for that order item.

The same rule reused on the next generated row must automatically operate against that next row's record.

This is essential to dynamic row generation.

---

# 44. Cross-Sheet References

Eventually support:

```text
Summary!B7
=
Details!G25
```

Cross-sheet dependencies must participate in the dependency graph.

---

# 45. Parameter References in Cells/Formulas

Templates should be able to use:

```text
TaxRate
ReportDate
Customer
FromDate
ToDate
```

inside formulas and conditions.

Example:

```text
=Amount*(1+TaxRate)
```

---

# 46. Expression Builder

Advanced users should be able to construct formulas visually.

Example:

```text
Field:
Order.Amount

Operation:
Multiply

Field:
TaxRate
```

Generate:

```text
=Order.Amount*TaxRate
```

This should reduce formula mistakes.

---

# 47. Automatic Excel Analysis

When a template Excel is uploaded, inspect:

- sheets
- sheet names
- used ranges
- headers
- labels
- existing formulas
- merged cells
- row patterns
- column patterns
- formatting cues
- repeated table regions
- likely report sections

The analysis should produce an intermediate representation before creating mappings.

---

# 48. Automatic Data Analysis

When JSON/data is uploaded, inspect:

- object structure
- arrays
- nested objects
- field names
- types
- sample values
- identifiers
- repeated structures
- likely parent/child relationships

Example:

```json
{
  "customers": [...],
  "orders": [...],
  "orderItems": [...],
  "products": [...]
}
```

should be identified as a candidate relational model.

---

# 49. Automatic Mapping

Example Excel header:

```text
Grahak Name
```

Data:

```text
customer_name
```

Suggested:

```text
Grahak Name
→ Customers.CustomerName
Confidence: 97%
```

Another:

```text
Order No
→ Orders.OrderId
Confidence: 99%
```

Another:

```text
Cost
→ Products.CostPrice
Confidence: 72%
Review required
```

---

# 50. Automatic Mapping Signals

Matching should consider:

- field name
- normalized field name
- labels
- aliases
- entity name
- data type
- sample values
- relationships
- primary/foreign keys
- Excel context
- Excel formulas
- neighboring columns
- section context
- previously approved mappings

No single heuristic should determine a high-impact mapping by itself.

---

# 51. Automatic User Review

After automatic mapping:

```text
Generated Mapping Review

✓ 37 high confidence mappings

⚠ 4 mappings require review

Cost
→ Product.CostPrice
72%

Customer
→ Customer.CustomerName
91%

[ Accept ] [ Change ]
```

User approval should create the reusable template definition.

---

# 52. JSON-Driven Report Generation

Input:

```text
data.json
+
report-template.xlsx
```

System:

```text
Analyze
 ↓
Map
 ↓
Review
 ↓
Save Template
 ↓
Generate
```

Afterward, new JSON data can be submitted to the same template.

---

# 53. Manual vs Automatic Must Share One Runtime

Manual mode and automatic mode must ultimately create the same internal model.

```text
Manual Designer
       ↓
Template Definition
       ↑
Automatic Mapper
       ↑
Excel + JSON
```

Then:

```text
Template Definition
        ↓
Same Query Engine
        ↓
Same Rule Engine
        ↓
Same Workbook Renderer
```

This is a core architectural requirement.

---

# 54. Backend Technology

Production backend:

```text
ASP.NET Core
```

Suggested services:

```text
Authentication
Workspace
Data Source
Schema Discovery
Data Model
Relationship
Query
Template
Rule
Report Execution
Workbook
Export
Auto Mapping
Audit
```

---

# 55. Backend APIs

Likely API groups:

```text
/api/data-sources
/api/data-model
/api/entities
/api/relationships
/api/queries
/api/templates
/api/templates/{id}/definition
/api/templates/{id}/validate
/api/templates/{id}/preview
/api/reports/generate
/api/reports/{id}
/api/export/xlsx
/api/auto-map
```

The exact API surface can be refined after the domain model is stable.

---

# 56. Security Requirements

Production must:

- keep DB credentials server-side
- authorize table/source access
- validate all query inputs
- prevent SQL injection
- safely evaluate formulas/expressions
- protect uploaded files
- protect report outputs
- audit sensitive actions
- encrypt secrets
- support company security controls

---

# 57. Roles and Permissions

Potential roles:

```text
Admin
Data Architect
Template Designer
Report User
Viewer
```

Permissions:

- manage sources
- view schema
- manage relationships
- create templates
- edit templates
- publish templates
- generate reports
- export reports
- manage users

---

# 58. Auditability

Log important events:

- source created
- source updated
- source deleted
- relationship created
- template created
- template edited
- template published
- template version created
- mapping approved
- report generated
- report exported

A report execution should record:

- user
- template
- template version
- parameters
- filters
- data source context
- execution timestamp
- result/error state

---

# 59. Performance

Requirements:

- do not load full enterprise tables into browser
- prefer server-side filtering
- fetch only required fields
- use query planning
- paginate previews
- stream large exports when necessary
- cache schema metadata
- reuse safe query plans where appropriate
- incrementally recalculate dependent cells
- support large result sets

---

# 60. Reliability / Bulletproof Behavior

The application should fail explicitly rather than silently generate wrong data.

Examples:

```text
Missing field
→ validation error

Missing relationship
→ validation error

Circular formula
→ validation error

Source unavailable
→ execution error

Invalid parameter
→ validation error

Type mismatch
→ warning/error

No lookup match
→ configured null/not-found behavior
```

The system should provide diagnostic information sufficient for enterprise support.

---

# 61. Error Diagnostics

An error should identify as much context as possible:

```text
Sheet:
Customer Orders

Cell:
F12

Rule:
Lookup

Source:
OrderItems

Field:
ProductId

Problem:
No Product matched ProductId = P891
```

---

# 62. Null Handling

Templates should support explicit handling:

- blank
- `—`
- zero
- custom text
- error

Example:

```text
Missing Customer Name
→ Unknown Customer
```

---

# 63. Data Type Validation

The engine should detect and validate:

- number-to-text
- text-to-date
- null numeric values
- incompatible formulas
- invalid currency values
- invalid dates

Conversions should be explicit.

---

# 64. Current UI Direction

The visual style should remain:

- professional
- premium
- clean
- enterprise-ready
- consistent
- functional rather than decorative

The existing app shell should remain stable while functionality grows.

The visual system should be reused across:

```text
Dashboard
Data Sources
Data Model
Relationships
Query Builder
Templates
Studio
Reports
Settings
```

---

# 65. Recommended Frontend Structure

```text
src/
├── app/
│
├── components/
│
├── features/
│   ├── data-sources/
│   ├── data-model/
│   ├── relationships/
│   ├── query-builder/
│   ├── templates/
│   ├── spreadsheet/
│   ├── mapping/
│   ├── formulas/
│   ├── reports/
│   └── export/
│
├── runtime/
│   ├── data-context/
│   ├── rule-evaluator/
│   ├── dependency-graph/
│   ├── query-planner/
│   └── report-runtime/
│
├── stores/
├── types/
└── lib/
```

---

# 66. Recommended Domain Layers

```text
External Data
      ↓
Source Adapter
      ↓
Canonical Data Source
      ↓
Data Model
      ↓
Query Definition
      ↓
Template Definition
      ↓
Runtime Context
      ↓
Rule Evaluation
      ↓
Workbook
      ↓
XLSX
```

The browser UI should not contain duplicated business logic.

---

# 67. Core Domain Objects

Important domain objects include:

```text
DataSource
DataEntity
DataField
Relationship
DataModelCatalog
QueryDefinition
Template
TemplateDefinition
WorkbookDefinition
SheetDefinition
Section
RowRepeater
TemplateParameter
TemplateFilter
CellDefinition
CellRule
DependencyGraph
ReportExecution
ReportResult
WorkbookOutput
```

---

# 68. Example Real Company Report

## Data

```text
Customers
Orders
OrderItems
Products
Payments
```

## Relationships

```text
Customers.CustomerId
        ↓
Orders.CustomerId

Orders.OrderId
        ↓
OrderItems.OrderId

OrderItems.ProductId
        ↓
Products.ProductId

Orders.OrderId
        ↓
Payments.OrderId
```

## Excel

```text
CUSTOMER ORDER REPORT

Customer Name: __________
City: __________

Order ID | Order Date | Product | Qty | Rate | Cost | Total | Status
--------------------------------------------------------------------
         |            |         |     |      |      |       |
         |            |         |     |      |      |       |

Grand Total: __________
```

## Mappings

```text
Customer Name
→ Customers.CustomerName

City
→ Customers.City

Order ID
→ Orders.OrderId

Order Date
→ Orders.OrderDate

Product
→ Products.ProductName

Qty
→ OrderItems.Quantity

Rate
→ OrderItems.Rate

Cost
→ Products.CostPrice

Total
→ =Qty*Rate

Status
→ conditional/formula/business rule
```

## Filters

```text
Customer = selected customer
AND
OrderDate BETWEEN FromDate and ToDate
AND
Status = selected status
```

---

# 69. Complex Example

A complex workbook could have:

```text
Sheet 1: Executive Summary
Sheet 2: Customers
Sheet 3: Orders
Sheet 4: Order Details
Sheet 5: Payments
Sheet 6: Supporting Data
```

Data chain:

```text
Customer
  ↓
Orders
  ↓
OrderItems
  ↓
Products
  ↓
Payments
```

The report engine must support nested row contexts and cross-sheet calculations.

---

# 70. User Workflow After a Template Is Published

Example:

```text
Select Template
    ↓
Customer Order Report
    ↓
Customer:
ABC Industries
    ↓
From:
01-Aug-2026
    ↓
To:
31-Aug-2026
    ↓
Status:
Delivered
    ↓
Preview
    ↓
Generate
    ↓
Download XLSX
```

Next month:

```text
Same Template
+
New Parameters
+
Fresh Data
    ↓
New Excel
```

No manual reconstruction should be necessary.

---

# 71. Template Reuse

The same template may be reused across:

- customers
- branches
- months
- years
- report periods
- business units

Only runtime parameters/data should change.

---

# 72. Supporting Multiple Report Styles

The platform must not be hard-coded for only one report.

Possible report types:

- sales report
- customer statement
- inventory report
- vendor report
- project cost report
- profitability report
- payment report
- finance report
- HR report
- management report
- compliance report
- operational report

---

# 73. Importing Existing Excel Templates

An existing Excel workbook should be able to become the visual base for a template.

The system should preserve the layout and identify areas where data needs to be injected.

Potential workflow:

```text
Upload XLSX
    ↓
Inspect workbook
    ↓
Create workbook definition
    ↓
Identify report sections
    ↓
Configure mappings
    ↓
Save Template
```

---

# 74. Automatic Existing-Formula Handling

If the uploaded Excel contains:

```text
=D8*E8
```

the system should detect that as an existing formula and preserve or convert it into the internal formula representation.

The engine should know whether a cell is:

- static
- bound to data
- a formula
- a calculated aggregate
- a parameter
- a conditional

---

# 75. Report Parameters and Filters Should Be Template-Owned

Do not hardcode report filters into a single generated result.

Store:

```text
Customer parameter
From Date parameter
To Date parameter
Status parameter
```

inside the template definition.

This makes templates reusable.

---

# 76. Template and Data Separation

The most important architectural rule:

```text
Template = What the report should look like and how it should behave.

Data = Current enterprise data.

Runtime = Applies the template to current data.
```

Do not store large runtime datasets inside the reusable template.

---

# 77. Production Data Flow

Final production architecture:

```text
                    SQL SERVER / APIs
                           │
                           ▼
                  DATA CONNECTOR LAYER
                           │
                           ▼
                  SCHEMA DISCOVERY
                           │
                           ▼
                    DATA MODEL
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
      Entities         Fields         Relationships
          │                │                │
          └────────────────┼────────────────┘
                           ▼
                    QUERY DEFINITION
                           │
                           ▼
                     TEMPLATE
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
      Parameters        Filters        Cell Rules
                           │
                           ▼
                    REPORT RUNTIME
                           │
                           ▼
                  DEPENDENCY ENGINE
                           │
                           ▼
                  WORKBOOK GENERATOR
                           │
                           ▼
                         XLSX
```

---

# 78. Automatic Mode Flow

```text
Excel Template
      +
JSON / Schema
      ↓
Workbook Analyzer
      +
Data Profiler
      ↓
Semantic Matcher
      ↓
Relationship Discovery
      ↓
Mapping Suggestions
      ↓
Formula Detection
      ↓
Repeater Detection
      ↓
Validation
      ↓
User Review
      ↓
Template Definition
      ↓
Same Report Runtime
      ↓
XLSX
```

---

# 79. MVP

A useful first complete MVP should be able to:

1. Connect one test data environment.
2. Expose several entities.
3. Create relationships.
4. Create a query/filter definition.
5. Create a workbook template.
6. Select any cell.
7. Bind it to a source field.
8. Bind it through a lookup.
9. Define formulas.
10. Define aggregates.
11. Define conditional cells.
12. Configure repeating detail rows.
13. Preview generated data.
14. Validate the template.
15. Generate the actual workbook.
16. Export `.xlsx`.

The most important criterion is that the complete path works end-to-end.

---

# 80. Production Roadmap

## Phase 1 — Foundation

- canonical source model
- registry
- semantic data model
- template definition
- workbook definition
- validation framework

## Phase 2 — Data Modeling

- schema discovery
- metadata
- aliases
- relationships
- relationship graph

## Phase 3 — Query Builder

- fields
- filters
- parameters
- joins
- sorting
- grouping
- aggregates
- query preview

## Phase 4 — Workbook Studio

- multi-sheet editing
- cell selection
- formatting
- formula bar
- sheet management

## Phase 5 — Universal Cell Rules

- source
- lookup
- formula
- aggregate
- conditional
- dependency graph
- validation

## Phase 6 — Runtime

- query planner
- runtime context
- rule evaluator
- dependency evaluator
- row repeater
- nested contexts
- master/detail

## Phase 7 — Workbook Rendering

- populate workbook
- preserve formatting
- expand rows
- calculate formulas
- preview

## Phase 8 — Export

- XLSX
- large exports
- downloadable result
- audit metadata

## Phase 9 — Automatic Mapping

- Excel analysis
- JSON analysis
- semantic matching
- confidence scores
- mapping review
- formula detection
- repeater detection

## Phase 10 — Enterprise Backend

- ASP.NET Core
- SQL Server
- authentication
- authorization
- audit
- background jobs
- scheduling
- scalable report execution

---

# 81. Critical Architectural Decision

Do not build the product around:

```text
Excel Cell → Value
```

Build it around:

```text
Excel Cell
    ↓
Cell Rule
    ↓
Query / Relationship Context
    ↓
Data
    ↓
Transformation / Calculation
    ↓
Runtime Value
```

That decision enables arbitrary future report complexity.

---

# 82. Target Final Experience

The user should ultimately be able to say:

> Here are the company data sources. Show me the available schema. I will design my Excel exactly how I want. For each cell I can choose where the value comes from, how it is looked up, what formula it uses, what conditions apply, and what source rows repeat. I can define filters and user parameters. Save this as a reusable template. Later, provide fresh data and parameters and generate the complete Excel automatically.

And in automatic mode:

> Here is an Excel template and JSON/schema. Analyze both, suggest the field/relationship/formula/repeater mappings, let me review uncertain mappings, save the template, and generate the report.

---

# 83. Final Product Statement

**Universal Data Studio** is intended to become a general-purpose enterprise Excel automation platform that transforms structured company data into fully formatted, reusable, dynamic Excel reports.

Its core value is the combination of:

```text
Multi-source data
+
Schema awareness
+
Relationships
+
Visual query/filter design
+
Excel workbook design
+
Cell-level rules
+
Row repetition
+
Formula/aggregate engine
+
Dependency graph
+
Reusable templates
+
Automatic template/data mapping
+
Reliable workbook generation
```

The final system should make it possible to design a report once and then repeatedly generate correct Excel workbooks from fresh data without rebuilding the report manually.
