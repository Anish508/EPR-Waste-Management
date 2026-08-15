# CircularIQ – Data Analytics Pipeline & Role Responsibilities

This document outlines how operational data entered across roles in **CircularIQ** flows through Hostinger MySQL into Microsoft Fabric and Power BI analytics.

---

## 1. Quick Login Credentials & Categorized Domain Access

Users can switch accounts via `/login` using the pre-seeded credentials below:

| Role Name | User Name | Login Email | Organization | Access Domain Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | Sarah Jenkins | `admin@circulariq.io` | CircularIQ Governance Platform | All 4 Domains (Overview, Operations, Compliance, Analytics, Administration) |
| **Company Admin** | David Miller | `david.m@aquapure.com` | AquaPure Consumer Goods Ltd. | Operations, Compliance, Analytics, Administration |
| **Collection Agency** | Rajesh Kumar | `rajesh@ecologistics.com` | EcoLogistics Waste Solutions | Waste Collection, Reports, Uploads |
| **Recycler** | Elena Rostova | `elena@repoly.com` | RePoly CleanTech Industries | Recycler Portal, Reports, Uploads |
| **Compliance Officer** | Dr. Aris Vance | `aris.vance@cpcb.gov.in` | CPCB Regulatory Office | Operations, Compliance, Analytics, Data Governance |

---

## 2. Analytical Purpose of Each Operational Role

### 1. Super Admin (`admin@circulariq.io`)
* **Data Action**: Onboards companies, manages global material emission factors (`dim_material`), and audits data quality scores.
* **Analytics Output**: Sets baseline carbon emission factors used in Fabric Gold `fact_carbon` tables.

### 2. Company Admin (`david.m@aquapure.com`)
* **Data Action**: Registers SKUs, packaging plastic weights, annual sales volume, and business units.
* **Analytics Output**: Generates `fact_product_plastic` rows and computes annual EPR target obligations.

### 3. Collection Agency (`rajesh@ecologistics.com`)
* **Data Action**: Accepts collection requests, records actual weighbridge weights (kg), logs GPS coordinates, and updates pickup timestamps.
* **Analytics Output**: Generates `fact_collection` rows for Fabric Bronze/Silver ingestion and logistics heatmaps in Power BI.

### 4. Recycler (`elena@repoly.com`)
* **Data Action**: Inputs received vs processed weights, calculates recovery yield %, and issues digital certificates (`CERT-REC-*`).
* **Analytics Output**: Populates `fact_recycling` and computes virgin polymer recovery yield metrics.

### 5. Compliance Officer (`aris.vance@cpcb.gov.in`)
* **Data Action**: Audits recycling certificates and inspects data governance scores.
* **Analytics Output**: Drives `fact_epr_compliance` and triggers regulatory compliance status updates.

---

## 3. The End-to-End Analytics Pipeline

```text
1. [User Input in Next.js]
   - Company Admin registers SKU (18.5g PET, 12M units = 222 MT plastic)
        │
        ▼
2. [Operational Database: Hostinger MySQL]
   - Saved in 'Product' table with 'created_at' timestamp
        │
        ▼
3. [MS Fabric Data Factory Incremental Sync]
   - Ingested into Lakehouse 'bronze_product' Delta Parquet
        │
        ▼
4. [Fabric Silver Cleansing Notebook]
   - Validates schema, deduplicates SKUs, calculates total plastic MT
        │
        ▼
5. [Fabric Gold Warehouse]
   - Populates 'dim_product' & 'fact_product_plastic'
        │
        ▼
6. [Power BI DirectLake]
   - Power BI renders Product Footprint & EPR Compliance dashboards
```
