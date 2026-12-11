# RadiaSense - AWS Cloud Deployment & HIPAA Compliance Guide

This document outlines production-grade architecture blueprints for hosting RadiaSense on Amazon Web Services (AWS) in compliance with the Health Insurance Portability and Accountability Act (HIPAA).

---

## 1. High-Level Architecture Diagram

```
                 [ Hospital Client / Radiologist Workstation ]
                                      │
                                      ▼ HTTPS (TLS 1.3)
                           [ AWS CloudFront + WAF ]
                                      │
                   ┌──────────────────┴──────────────────┐
                   ▼                                     ▼
        [ S3 Static Hosting ]                 [ Application Load Balancer ]
          (React Dashboard)                              │
                                                         ▼
                                       [ Private VPC Subnet (EC2 G4dn.xlarge) ]
                                          FastAPI + PyTorch GPU Engine
                                                         │
                        ┌────────────────────────────────┼────────────────────────────────┐
                        ▼                                ▼                                ▼
              [ AWS S3 Encrypted Bucket ]     [ AWS Lambda Worker ]             [ Amazon CloudWatch ]
              (DICOM Scans + Overlays)        (Metadata & Windowing)             (Immutable Audit Logs)
```

---

## 2. Infrastructure Components

### A. Model Inference on AWS EC2 GPU
- **Instance Type**: `g4dn.xlarge` (4 vCPUs, 16 GB RAM, 1x NVIDIA T4 GPU 16 GB VRAM)
- **Containerization**: Docker with NVIDIA Container Toolkit running PyTorch 2.x and Uvicorn workers.
- **Auto-Scaling**: Configured with target tracking policy on GPU utilization (>70% triggers scale-out).

### B. Medical Image & DICOM Storage on AWS S3
- **Bucket Configuration**:
  - SSE-KMS (AWS Key Management Service) customer-managed encryption keys.
  - S3 Object Lock (Write-Once-Read-Many / WORM) enabled for tamper-evident medical imaging audit trails.
  - Lifecycle Rules: Transition active studies from S3 Standard to S3 Flexible Retrieval (Glacier) after 90 days.

### C. Serverless Image Preprocessing via AWS Lambda
- Triggered automatically on `s3:ObjectCreated:*`.
- Extracts DICOM tags (PatientID, StudyDate, Modality, BodyPartExamined, Manufacturer).
- Applies Hounsfield window leveling (Lung window: -600/1500 HU, Brain window: 40/80 HU) and caches 512x512 preview tensors.

---

## 3. HIPAA Regulatory Compliance Checklist

> [!IMPORTANT]
> The following technical safeguards must be operationalized before processing Protected Health Information (PHI):

1. **Business Associate Agreement (BAA)**:
   - Execute an enterprise BAA with Amazon Web Services covering EC2, S3, KMS, CloudWatch, and CloudTrail.
2. **Data Encryption**:
   - **In Transit**: Minimum TLS 1.3 with AES-256-GCM cipher suites across all endpoints.
   - **At Rest**: AES-256 encryption via AWS KMS on all EBS volumes, S3 buckets, and RDS instances.
3. **Identity & Access Management (IAM)**:
   - Multi-Factor Authentication (MFA) enforcement on all clinician accounts.
   - Least-privilege role-based access control (RBAC): Radiologist, Attending Physician, AI Auditor.
4. **Audit Logging & Traceability**:
   - AWS CloudTrail logging all API calls, image reads, downloads, and inference requests with tamper detection.
   - Logs retained for a minimum of 6 years per 45 CFR § 164.316(b)(2).
5. **De-Identification Pipeline**:
   - Implementation of HIPAA Safe Harbor de-identification (stripping of all 18 identifiers including names, MRNs, dates, and geographic tags from DICOM metadata before inference).
