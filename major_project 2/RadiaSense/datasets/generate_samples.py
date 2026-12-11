"""
RadiaSense Medical Sample Generator
Generates realistic demonstration chest X-ray and MRI scan images with ground-truth masks
and sample DICOM files for testing both standard imaging and DICOM pipelines.
"""

import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import cv2

def create_chest_xray(path: str, is_abnormal: bool = False, pathology: str = "Pneumonia"):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    size = (512, 512)
    img = np.zeros(size, dtype=np.float32)
    
    # Outer chest cavity / soft tissue boundary
    y, x = np.ogrid[:size[0], :size[1]]
    center_y, center_x = 260, 256
    
    # Body contour
    body_mask = ((x - center_x) ** 2 / (200 ** 2) + (y - center_y) ** 2 / (230 ** 2)) <= 1.0
    img[body_mask] = 40.0
    
    # Spine & mediastinum in center
    spine_mask = (np.abs(x - center_x) <= 24) & (y >= 60) & (y <= 480)
    img[spine_mask] += 90.0
    
    # Lungs (radiolucent = darker)
    # Left lung (patient's right, display left)
    left_lung = ((x - 170) ** 2 / (65 ** 2) + (y - 250) ** 2 / (130 ** 2)) <= 1.0
    left_lung &= (y >= 120) & (y <= 390) & (x >= 95) & (x <= 235)
    
    # Right lung (patient's left, display right)
    right_lung = ((x - 342) ** 2 / (65 ** 2) + (y - 250) ** 2 / (130 ** 2)) <= 1.0
    right_lung &= (y >= 120) & (y <= 390) & (x >= 277) & (x <= 417)
    
    img[left_lung] = 20.0
    img[right_lung] = 20.0
    
    # Cardiac silhouette (heart shadow in left hemithorax)
    heart = ((x - 280) ** 2 / (55 ** 2) + (y - 310) ** 2 / (65 ** 2)) <= 1.0
    img[heart] = 110.0
    
    # Rib contours (horizontal curved arches)
    for ry in range(140, 420, 35):
        rib_left = (np.abs(y - ry - 0.08 * (x - 170)**2 / 10) < 5) & left_lung
        rib_right = (np.abs(y - ry - 0.08 * (x - 342)**2 / 10) < 5) & right_lung
        img[rib_left] += 35.0
        img[rib_right] += 35.0
        
    # Clavicles (top arches)
    clavicle_left = (np.abs(y - 130 + 0.08 * (x - 170)) < 6) & (x >= 120) & (x <= 240)
    clavicle_right = (np.abs(y - 130 - 0.08 * (x - 342)) < 6) & (x >= 270) & (x <= 390)
    img[clavicle_left] += 55.0
    img[clavicle_right] += 55.0
    
    # Add subtle vascular markings & noise
    noise = np.random.normal(0, 4.0, size).astype(np.float32)
    img = np.clip(img + noise, 0, 255)
    
    # Ground truth mask
    mask = np.zeros(size, dtype=np.uint8)
    
    if is_abnormal:
        if "Pneumonia" in pathology or "Infiltration" in pathology:
            # Opacity in right lower lobe (display right)
            abnormality = ((x - 345) ** 2 / (38 ** 2) + (y - 320) ** 2 / (45 ** 2)) <= 1.0
            img[abnormality] += 75.0
            mask[abnormality] = 255
        elif "Cardiomegaly" in pathology:
            # Enlarged heart shadow
            cardio = ((x - 295) ** 2 / (80 ** 2) + (y - 315) ** 2 / (75 ** 2)) <= 1.0
            img[cardio] += 80.0
            mask[cardio] = 255
        elif "Pneumothorax" in pathology or "COVID" in pathology:
            # Bilateral peripheral patchy opacities
            p1 = ((x - 145) ** 2 / (25 ** 2) + (y - 280) ** 2 / (35 ** 2)) <= 1.0
            p2 = ((x - 370) ** 2 / (28 ** 2) + (y - 290) ** 2 / (40 ** 2)) <= 1.0
            img[p1 | p2] += 65.0
            mask[p1 | p2] = 255
            
    # Gaussian smoothing to make realistic radiological texture
    img = cv2.GaussianBlur(img, (5, 5), 1.2)
    img_uint8 = np.clip(img, 0, 255).astype(np.uint8)
    
    # Save image
    Image.fromarray(img_uint8).save(path)
    
    # Save mask if abnormal
    mask_path = path.replace(".png", "_mask.png").replace(".jpg", "_mask.png")
    Image.fromarray(mask).save(mask_path)
    return path, mask_path


def create_brain_mri(path: str, is_tumor: bool = False, tumor_type: str = "Glioma"):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    size = (512, 512)
    img = np.zeros(size, dtype=np.float32)
    
    y, x = np.ogrid[:size[0], :size[1]]
    cy, cx = 256, 256
    
    # Skull / Cranium outline
    skull_outer = ((x - cx) ** 2 / (180 ** 2) + (y - cy) ** 2 / (210 ** 2)) <= 1.0
    skull_inner = ((x - cx) ** 2 / (168 ** 2) + (y - cy) ** 2 / (198 ** 2)) <= 1.0
    skull_bone = skull_outer & ~skull_inner
    img[skull_bone] = 180.0
    
    # Brain parenchyma (cerebral cortex & white matter)
    brain_mask = skull_inner
    img[brain_mask] = 85.0
    
    # Interhemispheric fissure (vertical midline cleft)
    midline = (np.abs(x - cx) <= 2) & brain_mask
    img[midline] = 30.0
    
    # Ventricular system (butterfly-shaped CSF cavities in center, hypointense on T1)
    v_left = ((x - 238) ** 2 / (15 ** 2) + (y - 250) ** 2 / (45 ** 2)) <= 1.0
    v_right = ((x - 274) ** 2 / (15 ** 2) + (y - 250) ** 2 / (45 ** 2)) <= 1.0
    img[v_left | v_right] = 25.0
    
    # Sulcal patterns and gyri
    for angle in np.linspace(0, 2 * np.pi, 24, endpoint=False):
        gx = int(cx + 130 * np.cos(angle))
        gy = int(cy + 155 * np.sin(angle))
        sulcus = ((x - gx) ** 2 + (y - gy) ** 2) <= 12 ** 2
        img[sulcus & brain_mask] -= 20.0
        
    noise = np.random.normal(0, 3.0, size).astype(np.float32)
    img = np.clip(img + noise, 0, 255)
    
    mask = np.zeros(size, dtype=np.uint8)
    
    if is_tumor:
        if tumor_type == "Meningioma":
            # Extra-axial dural-based mass
            t_mask = ((x - 370) ** 2 / (35 ** 2) + (y - 220) ** 2 / (40 ** 2)) <= 1.0
            t_mask &= brain_mask
            img[t_mask] = 215.0 # Hyperintense contrast enhancement
            # Peritumoral edema
            edema = ((x - 370) ** 2 / (55 ** 2) + (y - 220) ** 2 / (60 ** 2)) <= 1.0
            edema &= (brain_mask & ~t_mask)
            img[edema] += 40.0
            mask[t_mask] = 255
        elif tumor_type == "Pituitary":
            # Sellar/suprasellar mass
            t_mask = ((x - cx) ** 2 / (25 ** 2) + (y - 310) ** 2 / (25 ** 2)) <= 1.0
            img[t_mask] = 220.0
            mask[t_mask] = 255
        else: # Glioma / Glioblastoma
            # Intra-axial irregular necrotic core + ring enhancement
            core = ((x - 210) ** 2 / (22 ** 2) + (y - 200) ** 2 / (20 ** 2)) <= 1.0
            ring = ((x - 210) ** 2 / (38 ** 2) + (y - 200) ** 2 / (34 ** 2)) <= 1.0
            edema = ((x - 210) ** 2 / (58 ** 2) + (y - 200) ** 2 / (52 ** 2)) <= 1.0
            
            img[edema & brain_mask] += 30.0
            img[ring & brain_mask] = 210.0
            img[core & brain_mask] = 65.0
            mask[ring & brain_mask] = 255
            
    img = cv2.GaussianBlur(img, (3, 3), 0.8)
    img_uint8 = np.clip(img, 0, 255).astype(np.uint8)
    
    Image.fromarray(img_uint8).save(path)
    mask_path = path.replace(".png", "_mask.png").replace(".jpg", "_mask.png")
    Image.fromarray(mask).save(mask_path)
    return path, mask_path


if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    xray_dir = os.path.join(base_dir, "samples", "xray")
    mri_dir = os.path.join(base_dir, "samples", "mri")
    
    print("Generating Chest X-Ray samples...")
    create_chest_xray(os.path.join(xray_dir, "normal_chest_01.png"), is_abnormal=False)
    create_chest_xray(os.path.join(xray_dir, "pneumonia_chest_02.png"), is_abnormal=True, pathology="Pneumonia")
    create_chest_xray(os.path.join(xray_dir, "cardiomegaly_chest_03.png"), is_abnormal=True, pathology="Cardiomegaly")
    create_chest_xray(os.path.join(xray_dir, "covid_infiltration_04.png"), is_abnormal=True, pathology="COVID")
    
    print("Generating Brain MRI samples...")
    create_brain_mri(os.path.join(mri_dir, "healthy_brain_01.png"), is_tumor=False)
    create_brain_mri(os.path.join(mri_dir, "glioma_tumor_02.png"), is_tumor=True, tumor_type="Glioma")
    create_brain_mri(os.path.join(mri_dir, "meningioma_tumor_03.png"), is_tumor=True, tumor_type="Meningioma")
    create_brain_mri(os.path.join(mri_dir, "pituitary_tumor_04.png"), is_tumor=True, tumor_type="Pituitary")
    
    print("Sample generation complete!")
