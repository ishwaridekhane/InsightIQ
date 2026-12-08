# InsightIQ

**Business Analytics & Decision Support Platform**

InsightIQ transforms structured sales datasets into interactive dashboards, helping users understand revenue, gross profit, sales trends and business segment performance.

## Features

- CSV upload with schema and value validation
- Dataset replacement and deletion
- PostgreSQL storage of structured sales records
- Revenue, gross profit, units sold and profit margin KPIs
- Monthly revenue trends, category and regional comparisons
- Interactive filters, top-product insights and sample CSV download

## Architecture

```text
CSV → Angular / Nginx → Spring Boot REST API
                               ↓
                      Validation & transformation
                               ↓
                          PostgreSQL
                               ↓
                      Java analytics → Dashboard
```

| Layer | Technology |
|---|---|
| Frontend | Angular, TypeScript, Nginx |
| Backend | Java, Spring Boot, Spring Data JPA |
| Database | PostgreSQL |
| Data processing | Apache Commons CSV, Java Streams, BigDecimal |
| Deployment | Docker Compose, Kubernetes |

## Dataset format

```csv
date,category,product,region,quantity,unit_price,unit_cost
2026-01-10,Electronics,Headphones,West,15,2000,1200
```

Dates use YYYY-MM-DD and monetary values are in INR.

## KPI calculations

| KPI | Formula |
|---|---|
| Revenue | Sum of quantity × unit price |
| Gross profit | Sum of quantity × (unit price − unit cost) |
| Units sold | Sum of quantity |
| Profit margin | Gross profit / revenue × 100 |

Monthly, category and regional aggregations are calculated in the Java service layer.

## Getting started

Prerequisites: Java 17 or newer, Maven and Docker Desktop with Compose.

```sh
mvn clean package -DskipTests
docker compose up --build -d
```

Open http://localhost:4202, download the sample CSV and upload it to explore the dashboard.

For local Kubernetes, build the images, create the `insightiq` namespace and the `insightiq-secrets` secret with `DB_PASSWORD`.

```sh
kubectl -n insightiq apply -f k8s/deployment.yaml
kubectl -n insightiq port-forward service/frontend 4202:80
```

## Limitations

- Supports the defined sales CSV schema, up to 10,000 rows and 5 MB.
- New uploads replace the current dataset.
- Profit represents gross profit, not net income.
- No authentication or configured horizontal autoscaling; intended for local demonstration.

## Author

Ishwari Dekhane — B.Tech Computer Science & Engineering (AI & Analytics).
