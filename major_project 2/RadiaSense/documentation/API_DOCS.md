# RadiaSense - RESTful API Specification

The RadiaSense backend is powered by FastAPI, featuring auto-generated interactive OpenAPI/Swagger documentation at `/docs` and ReDoc at `/redoc`.

---

## Base URL
```
http://localhost:8000
```

---

## Endpoints

### 1. System Health Check
- **`GET /api/health`**
- **Response**:
```json
{
  "status": "healthy",
  "service": "RadiaSense Diagnostic Imaging Assistant",
  "version": "2.0.0",
  "cuda_available": false,
  "device": "CPU",
  "models_loaded": {
    "xray_classifier": "ResNet-50 / VGG-16 Multi-Label",
    "mri_classifier": "ResNet-50 4-Class Brain Tumor",
    "explainability": "Grad-CAM Activation Engine",
    "segmentation": "Mask R-CNN / ResNet-U-Net Pipeline",
    "dicom_processor": "Active"
  }
}
```

---

### 2. Sample Image Cohort
- **`GET /api/samples`**
- Returns list of pre-generated benchmark scans for Chest X-Ray and Brain MRI.

---

### 3. Image Upload
- **`POST /api/upload`**
- **Content-Type**: `multipart/form-data`
- **Parameters**:
  - `file`: Medical image (PNG, JPG, JPEG, or DICOM `.dcm`)
  - `modality` (optional): `"Chest X-Ray"` or `"Brain MRI"`
- **Response**: File identifier, saved path, DICOM metadata (if applicable), and preview URL.

---

### 4. Comprehensive Full Analysis
- **`POST /api/analyze`**
- **Parameters** (`form-data`):
  - `image_path`: Path to image on server
  - `modality`: `"Chest X-Ray"` or `"Brain MRI"`
  - `model_architecture`: `"resnet50"`, `"vgg16"`, or `"vit"`
  - `patient_id` (optional): Patient accession code
- **Response**:
  - `classification`: Verdict, status, overall confidence, multi-class probabilities
  - `explainability`: URLs for Grad-CAM overlay, colormap, and side-by-side comparison
  - `segmentation`: Bounding boxes, lesion footprint %, Dice similarity coefficient
  - `report`: Complete structured draft radiology report
  - `disclaimer`: Clinical decision-support disclaimer

---

### 5. Chest X-Ray Prediction
- **`POST /api/predict/xray`**
- **Parameters**: `image_path`, `model_architecture`

---

### 6. Brain MRI Prediction
- **`POST /api/predict/mri`**
- **Parameters**: `image_path`, `model_architecture`

---

### 7. Grad-CAM Explainability
- **`POST /api/gradcam`**
- **Parameters**: `image_path`, `modality`, `target_abnormality`

---

### 8. Abnormality Segmentation
- **`POST /api/segment`**
- **Parameters**: `image_path`, `modality`, `target_pathology`

---

### 9. Generate Clinical Report
- **`POST /api/generate-report`**
- **Body**: `ReportRequest` JSON payload

---

### 10. Analysis Audit History
- **`GET /api/history`**
- Retrieves chronological list of evaluated studies and findings.

---

### 11. Benchmark Metrics Suite
- **`GET /api/metrics`**
- Returns measured accuracy, F1, AUC, Dice, and BLEU-4 metrics.
