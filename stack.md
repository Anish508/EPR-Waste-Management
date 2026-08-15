For your CircularIQ – Enterprise Sustainability Intelligence Platform, the stack should look like something an enterprise would actually build today while still being achievable for you.

Technology Stack
Frontend
Next.js 16 (App Router)
React 19
TypeScript
Tailwind CSS
Shadcn UI
TanStack Table
TanStack Query
React Hook Form
Zod
Framer Motion
Recharts (for operational charts)
Backend
Primary Backend
Next.js Route Handlers
Server Actions
Prisma ORM
Secondary Backend (Analytics & AI Services)
FastAPI
Python 3.12
SQLAlchemy
Pydantic

Use FastAPI only when required for:

AI APIs
Python ETL
Document Processing
OCR
Data Science Models
Background Processing
Database
Operational Database
Hostinger MySQL

Purpose

Companies
Users
Products
Collections
Recyclers
Certificates
Uploads
Event Logs
Authentication
Clerk Authentication

Features

Organization Support
RBAC
Social Login
Session Management
Multi Tenant
File Storage
Cloudinary

Store

Images
Certificates
PDF
Excel
CSV
Data Validation
Zod
React Hook Form
Pydantic (FastAPI)
Background Jobs
Inngest

Future

Notifications
Report Generation
Event Processing
Scheduled Jobs
Maps
Google Maps API

Future Features

Collection Locations
Recycler Locations
Route Mapping
Notifications
Resend (Email)
Twilio / WhatsApp API (Future)
Data Engineering Stack
Data Ingestion
Microsoft Fabric Data Factory
Fabric Data Pipelines
Data Lake
Microsoft OneLake

Architecture

Bronze Layer
Silver Layer
Gold Layer
ETL
Python
Pandas
Fabric Notebooks
Data Warehouse
Microsoft Fabric Warehouse
Analytical Warehouse
Snowflake

Purpose

Historical Analytics
Advanced SQL
Long-term Reporting
Business Intelligence
Power BI

Dashboards

Executive Dashboard
Compliance Dashboard
Sustainability Dashboard
Carbon Dashboard
Data Governance Dashboard
AI
OpenAI API / Azure OpenAI (Future)

Features

Executive Summary
Dashboard Explanation
Compliance Insights
Sustainability Recommendations
Natural Language Analytics
Document Intelligence (Future)
Azure Document Intelligence
OCR

Extract

Certificates
Invoices
Recycler Documents
APIs
REST API
OpenAPI / Swagger
Webhooks

Future

ERP Integration
Government APIs
Third-party Integrations
Security
Clerk Authentication
JWT
HTTPS
Role-Based Access Control
Audit Logs
Activity Logs
Secure File Upload
Input Validation
DevOps
Git
GitHub
GitHub Actions (CI/CD)
Vercel (Frontend)
Railway / Render (FastAPI)
Hostinger (MySQL)
Microsoft Fabric Workspace
Snowflake Cloud
Project Structure
Frontend
│
├── Next.js
├── TypeScript
├── Tailwind
├── Shadcn UI
├── TanStack Query
└── React Hook Form

Backend
│
├── Next.js Route Handlers
├── Prisma ORM
├── MySQL
└── FastAPI (Analytics Services)

Storage
│
├── Cloudinary
└── Hostinger MySQL

Analytics
│
├── Microsoft Fabric
├── OneLake
├── Python ETL
├── Fabric Warehouse
├── Snowflake
└── Power BI

AI
│
├── OpenAI
└── Azure Document Intelligence (Future)
Final Architecture
Users
      │
      ▼
Next.js SaaS Platform
      │
      ▼
Next.js APIs + Prisma
      │
      ▼
Hostinger MySQL
      │
      ▼
Fabric Data Pipeline
      │
      ▼
OneLake Bronze
      │
      ▼
Python ETL Notebook
      │
      ▼
OneLake Silver
      │
      ▼
Python KPI Notebook
      │
      ▼
OneLake Gold
      │
      ▼
Fabric Warehouse
      │
      ├────────────► Power BI
      │
      └────────────► Snowflake
Why this stack?

This combination is realistic, scalable, and achievable for an MVP while showcasing a broad range of skills:

Full-stack development: Next.js, TypeScript, Prisma, MySQL
Cloud authentication & storage: Clerk, Cloudinary
Data engineering: Microsoft Fabric, OneLake, Python ETL
Data warehousing: Fabric Warehouse, Snowflake
Business intelligence: Power BI
AI readiness: FastAPI + OpenAI integration

It also aligns well with roles in Full-Stack Development, Data Engineering, Business Intelligence, and Analytics Engineering, making it a strong portfolio project without introducing unnecessary complexity.