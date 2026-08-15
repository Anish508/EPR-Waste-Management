# CircularIQ — Data Analytics & Data Engineering Architecture

CircularIQ is structured as an **End-to-End Enterprise Data Analytics & Data Engineering Demonstration Platform**.

The platform captures operational transactions in real time via a web application, ingests them into a lakehouse medallion architecture, and models star-schema analytical data marts for Power BI dashboards.

---

## 1. End-to-End Architecture Data Pipeline

```text
┌─────────────────────────┐
│ OPERATIONAL DATA INPUT  │  Next.js 15 Web Application (User Inputs, SKU Registration, Pickup Logs)
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│ OPERATIONAL STORE (OLTP)│  Hostinger MySQL Database (Operational Source of Truth)
└───────────┬─────────────┘
            │  Incremental Watermark Sync via MS Fabric Data Factory
            ▼
┌─────────────────────────┐
│  MS FABRIC BRONZE LAYER │  Raw Lakehouse (Delta Parquet tables: bronze_products, bronze_collections)
└───────────┬─────────────┘
            │  Cleansing, Null Repair, Schema Validation & Deduplication
            ▼
┌─────────────────────────┐
│  MS FABRIC SILVER LAYER │  Cleansed & Standardized Lakehouse
└───────────┬─────────────┘
            │  Star Schema Dimensional Modeling
            ▼
┌─────────────────────────┐
│   MS FABRIC GOLD LAYER  │  Analytical Data Warehouse (Dimensions & Fact Tables)
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│     POWER BI REPORTS    │
│                         │  - Executive EPR Dashboard
│                         │  - Product Footprint Analytics
│                         │  - Collection & Logistics Analytics
│                         │  - Recycling Yield Reports
│                         │  - Carbon Avoidance Statement
└─────────────────────────┘
```

---

## 2. Microsoft Fabric Medallion Architecture

### Bronze Layer (Raw Lakehouse)
Copies operational tables incrementally from Hostinger MySQL without altering structure:
* `bronze_company`
* `bronze_business_unit`
* `bronze_product`
* `bronze_collection_request`
* `bronze_recycling_log`
* `bronze_epr_target`
* `bronze_audit_log`

### Silver Layer (Cleansed Lakehouse)
Performs data quality checks and standardization:
* Deduplicates repeated weighbridge and SKU entries.
* Fixes null GPS coordinates and validates format.
* Calculates total plastic weight ($g \times \text{annual units sold} / 1000$).
* Calculates material recovery yield percentage ($\text{processed weight} / \text{received weight} \times 100$).

### Gold Layer (Star-Schema Analytical Data Mart)
Organizes data into high-performance Dimensions and Fact tables:

#### Dimension Tables:
* `dim_company` (`company_id`, `company_name`, `epr_reg_number`, `industry_type`)
* `dim_product` (`product_id`, `sku`, `product_name`, `packaging_material`, `plastic_weight_grams`)
* `dim_material` (`material_id`, `code`, `category`, `emission_factor`, `recycling_factor`)
* `dim_date` (`date_id`, `year`, `quarter`, `month`, `day_of_week`)
* `dim_collection_agency` (`agency_id`, `agency_name`, `license_number`)
* `dim_recycler` (`recycler_id`, `recycler_name`, `facility_location`)

#### Fact Tables:
* `fact_product_plastic` (`product_id`, `company_id`, `units_sold`, `total_plastic_kg`)
* `fact_collection` (`collection_id`, `company_id`, `agency_id`, `weight_kg`, `status`)
* `fact_recycling` (`recycling_id`, `collection_id`, `received_kg`, `processed_kg`, `recovery_yield_pct`)
* `fact_epr_compliance` (`company_id`, `year`, `target_tons`, `collected_tons`, `recycled_tons`, `achievement_pct`)
* `fact_carbon` (`recycling_id`, `material_id`, `recycled_kg`, `co2_avoided_kg`, `credits_earned`)

---

## 3. Power BI Analytical Dashboard Specifications

1. **Executive EPR Dashboard**: Total plastic introduced, waste collected, waste recycled, overall EPR achievement %, and CO₂ avoided.
2. **Product & SKU Footprint**: Plastic weight by material category (PET vs HDPE vs Flexible), highest plastic-generating SKUs, and packaging intensity.
3. **Collection & Logistics Analytics**: Volume collected over time, agency performance comparisons, average pickup quantity, and geographical heatmaps.
4. **Recycling & Circular Economy**: Material recovery yield rates, incoming vs processed weight ratios, and certificate verification status.
5. **Carbon Intelligence Report**: GHG avoided by material type, virgin polymer displacement, and carbon credit estimates.
