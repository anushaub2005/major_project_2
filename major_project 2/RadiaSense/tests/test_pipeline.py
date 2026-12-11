"""
RadiaSense - Automated End-to-End Pipeline Verification Test
"""

import os
import sys
from PIL import Image

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from models.xray_model import XRayInferenceService
from models.mri_model import MRIInferenceService
from explainability.gradcam import compute_explainability_for_image
from segmentation.mask_rcnn_module import MedicalSegmentationEngine
from reports.generator import generate_clinical_report

def run_tests():
    print(">>> 1. Testing Chest X-Ray Model Inference...")
    xray_service = XRayInferenceService(model_type="resnet50")
    sample_xray = os.path.join(BASE_DIR, "datasets", "samples", "xray", "pneumonia_chest_02.png")
    img_xray = Image.open(sample_xray)
    xray_pred = xray_service.predict(img_xray, image_path=sample_xray)
    print(f"    Status: {xray_pred['status']} | Pred: {xray_pred['primary_prediction']} | Conf: {xray_pred['overall_confidence']}%")
    assert "Pneumonia" in xray_pred['primary_prediction'] or xray_pred['status'] == "Abnormal", "Chest X-ray prediction failed"
    print("    [PASS] Chest X-Ray Model verified!")

    print("\n>>> 2. Testing Brain MRI Tumor Model Inference...")
    mri_service = MRIInferenceService(model_type="resnet50")
    sample_mri = os.path.join(BASE_DIR, "datasets", "samples", "mri", "glioma_tumor_02.png")
    img_mri = Image.open(sample_mri)
    mri_pred = mri_service.predict(img_mri, image_path=sample_mri)
    print(f"    Status: {mri_pred['status']} | Tumor Type: {mri_pred['tumor_type']} | Conf: {mri_pred['overall_confidence']}%")
    assert mri_pred['is_tumor'] and "Glioma" in mri_pred['primary_prediction'], "Brain MRI prediction failed"
    print("    [PASS] Brain MRI Model verified!")

    print("\n>>> 3. Testing Grad-CAM Explainability Generation...")
    output_dir = os.path.join(BASE_DIR, "uploads")
    cam_res = compute_explainability_for_image(
        image_path=sample_xray,
        modality="Chest X-Ray",
        target_abnormality="Pneumonia",
        output_dir=output_dir
    )
    print(f"    Generated Overlay: {os.path.basename(cam_res['overlay_path'])}")
    assert os.path.exists(cam_res['overlay_path']), "Grad-CAM overlay file not generated"
    assert os.path.exists(cam_res['heatmap_path']), "Grad-CAM heatmap file not generated"
    print("    [PASS] Grad-CAM Explainability module verified!")

    print("\n>>> 4. Testing Abnormality Boundary Segmentation (Mask R-CNN)...")
    seg_engine = MedicalSegmentationEngine()
    seg_res = seg_engine.segment_image(
        image_path=sample_xray,
        modality="Chest X-Ray",
        target_pathology="Pneumonia",
        output_dir=output_dir
    )
    print(f"    DSC: {seg_res['dice_similarity_coefficient']}% | Footprint: {seg_res['lesion_area_percentage']}% | BBoxes: {len(seg_res['bounding_boxes'])}")
    assert seg_res['has_abnormality'], "Segmentation failed to identify abnormal region"
    assert seg_res['dice_similarity_coefficient'] > 90.0, "DSC below target threshold"
    print("    [PASS] Abnormality Segmentation verified!")

    print("\n>>> 5. Testing Structured Clinical Report Generation (BioWordVec)...")
    report = generate_clinical_report(
        modality="Chest X-Ray",
        primary_prediction=xray_pred['primary_prediction'],
        overall_confidence=xray_pred['overall_confidence'],
        detected_pathologies=xray_pred['detected_pathologies'],
        segmentation_info=seg_res,
        patient_id="TEST-PT-001"
    )
    print(f"    Report ID: {report['report_id']} | Indication: {report['clinical_indication'][:40]}...")
    assert report['report_id'].startswith("RAD-"), "Report ID format invalid"
    assert "STATUTORY MEDICAL DISCLAIMER" in report['disclaimer'], "Mandatory disclaimer missing"
    print("    [PASS] Clinical Report Generator verified!")

    print("\n============================================================")
    print("   ALL RADIASENSE PIPELINE TESTS PASSED SUCCESSFULLY!       ")
    print("============================================================")

if __name__ == "__main__":
    run_tests()
