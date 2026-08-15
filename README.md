# CircularIQ – Enterprise Sustainability Intelligence Platform

CircularIQ is an **End-to-End Enterprise Sustainability Intelligence & Data Engineering Demonstration Platform** for Extended Producer Responsibility (EPR), waste material flow tracking, and carbon intelligence.

## 🌟 Key Features

- **Executive Analytics Dashboard**: Real-time plastic introduced into market, waste collected, waste recycled, recovery yield %, and CO₂ avoided.
- **AI Data Analyst Bot**: Natural language analytics engine connecting live to **Snowflake Data Warehouse** (`CIRCULARIQ.ML` schema) powered by **Groq LLM** (`llama-3.3-70b-versatile`).
- **Official CPCB Compliance & Exports**: Export verified regulatory reports, collection manifests, recycler registers, carbon impact statements, and EPR certificates in valid **Excel (.xlsx)** and **PDF** formats.
- **Product & Packaging SKU Registry**: Track packaging plastic weight per unit and calculate total plastic footprint across SKUs.
- **Waste Collection & Logistics**: Digital waste pickup manifests with weight logs, GPS coordinates, and agency tracking.
- **Recycler Register & Audit**: Audited recycler processing logs, recovery yield percentages, and verified certificates.
- **Data Governance & OneLake Status**: Dynamic data quality validation and Microsoft Fabric Medallion Architecture (Bronze $\rightarrow$ Silver $\rightarrow$ Gold) monitoring.

---

## 🏗️ Architecture & Data Pipeline

```text
Operational Web App (Next.js 15)
        │
        ▼
Hostinger MySQL (Operational Store - OLTP)
        │
        ▼ Incremental Watermark Sync
MS Fabric Bronze (Raw OneLake Delta Parquet)
        │
        ▼ Deduplication & Schema Validation
MS Fabric Silver (Cleansed Lakehouse)
        │
        ▼ Star-Schema Dimensional Modeling
MS Fabric Gold / Snowflake Warehouse (CIRCULARIQ.ML)
        │
        ├──────────────────────────┐
        ▼                          ▼
Power BI Dashboards      AI Data Analyst (Groq LLM)
```

---

## 🛠️ Tech Stack

- **Frontend / Framework**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Recharts, Lucide Icons
- **Database & ORM**: Hostinger MySQL, Prisma ORM
- **Data Warehouse & AI**: Snowflake Data Warehouse, `snowflake-sdk`, Groq API (`llama-3.3-70b-versatile`)
- **Reporting & Exports**: SheetJS (`xlsx`), `jspdf`, `jspdf-autotable`
- **Authentication**: JWT, RBAC (Super Admin, Company Admin, Collection Agency, Recycler, Compliance Officer)

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+
- npm / pnpm

### 2. Environment Setup
Create a `.env` file in the root directory:

```env
DATABASE_URL="mysql://username:password@hostname:3306/database_name"
JWT_SECRET="your_jwt_secret"

GROQ_API_KEY="gsk_..."
SNOWFLAKE_ACCOUNT="QJQXNDD-XZ93920"
SNOWFLAKE_USERNAME="ANISH"
SNOWFLAKE_PASSWORD="your_snowflake_password"
SNOWFLAKE_DATABASE="CIRCULARIQ"
SNOWFLAKE_SCHEMA="ML"
SNOWFLAKE_WAREHOUSE="CIRCULARIQ_WH"
SNOWFLAKE_ROLE="ACCOUNTADMIN"
```

### 3. Installation & Local Execution
```bash
# Install dependencies
npm install

# Push database schema
npx prisma db push

# Seed database with initial realistic enterprise data
npm run db:seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 License
MIT License
