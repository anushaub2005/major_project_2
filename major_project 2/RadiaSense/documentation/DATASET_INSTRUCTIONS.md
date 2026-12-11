# RadiaSense - Dataset Preparation & Connection Guide

This guide details how to acquire, preprocess, and connect public medical imaging research datasets to RadiaSense.

---

## 1. Supported Research Datasets

### A. NIH ChestX-ray14
- **Source**: National Institutes of Health Clinical Center
- **Description**: 112,120 frontal-view X-ray images from 30,805 unique patients with 14 multi-label disease categories: Atelectasis, Cardiomegaly, Effusion, Infiltration, Mass, Nodule, Pneumonia, Pneumothorax, Consolidation, Edema, Emphysema, Fibrosis, Pleural Thickening, Hernia.
- **Download URL**: [Kaggle NIH ChestX-rays](https://www.kaggle.com/datasets/nih-chest-xrays/data) or [NIH Box Archive](https://nihcc.app.box.com/v/ChestXray-NIHCC)
- **Directory Target**: `datasets/raw/nih_chestxray/`

### B. Brain Tumor MRI Dataset
- **Source**: Kaggle Medical Imaging Community
- **Description**: 7,023 cranial MRI scans across 4 multi-class categories:
  - `glioma`
  - `meningioma`
  - `notumor` (Healthy Brain)
  - `pituitary`
- **Download URL**: [Kaggle Brain Tumor MRI Dataset](https://www.kaggle.com/datasets/masoudnickparvar/brain-tumor-mri-dataset)
- **Directory Target**: `datasets/raw/brain_tumor_mri/`

### C. COVID-19 Radiography Database
- **Source**: Qatar University, University of Dhaka, and collaborators
- **Description**: Winner of the COVID-19 Kaggle community dataset award. Contains 3,616 COVID-19 positive cases, 10,192 Normal cases, 6,012 Lung Opacity cases, and 1,345 Viral Pneumonia cases with lung segmentation masks.
- **Download URL**: [Kaggle COVID-19 Radiography](https://www.kaggle.com/datasets/tawsifurrahman/covid19-radiography-database)
- **Directory Target**: `datasets/raw/covid19_radiography/`

### D. Open-I Indiana University Chest X-Ray & Reports
- **Source**: U.S. National Library of Medicine
- **Description**: 7,470 chest X-ray images paired with 3,955 human-verified clinical radiology reports (MeSH terms, Findings, Impression). Used for BioWordVec report generation benchmark.
- **Download URL**: [Open-I Medical Image Repository](https://openi.nlm.nih.gov)
- **Directory Target**: `datasets/raw/open_i/`

---

## 2. Directory Layout

Place downloaded datasets into the `datasets/` tree as follows:

```
RadiaSense/
  datasets/
    generate_samples.py      # Generates synthetic sample cohort
    samples/                 # High-resolution clinical demo scans
      xray/
        normal_chest_01.png
        pneumonia_chest_02.png
        cardiomegaly_chest_03.png
        covid_infiltration_04.png
      mri/
        healthy_brain_01.png
        glioma_tumor_02.png
        meningioma_tumor_03.png
        pituitary_tumor_04.png
    raw/                     # External dataset storage
      nih_chestxray/
      brain_tumor_mri/
      covid19_radiography/
      open_i/
```

---

## 3. Running Preprocessing & Model Training

### Chest X-Ray Training:
```bash
python training/train_xray.py --epochs 10 --batch_size 16
```

### Brain MRI Training:
```bash
python training/train_mri.py
```

### Audit Measured Performance:
```bash
python training/evaluate_metrics.py
```
