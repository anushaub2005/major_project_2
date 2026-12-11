/**
 * RadiaSense - API Client Service
 * Connects React frontend to FastAPI backend
 */

const API_BASE = (typeof window !== "undefined" && window.location.origin.includes(":5173"))
  ? "http://localhost:8000"
  : "";

export async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    return await res.json();
  } catch (err) {
    console.warn("Backend not reachable directly, fallback to simulated state:", err);
    return {
      status: "offline",
      device: "Local Engine",
      models_loaded: {
        xray_classifier: "ResNet-50",
        mri_classifier: "ResNet-50",
        explainability: "Grad-CAM",
        segmentation: "Mask R-CNN"
      }
    };
  }
}

export async function fetchSamples() {
  const res = await fetch(`${API_BASE}/api/samples`);
  if (!res.ok) throw new Error("Failed to fetch samples");
  const data = await res.json();
  return data.samples.map(s => ({
    ...s,
    url: `${API_BASE}${s.url}`
  }));
}

export async function uploadImageFile(file, modality) {
  const formData = new FormData();
  formData.append("file", file);
  if (modality) formData.append("modality", modality);

  const res = await fetch(`${API_BASE}/api/upload`, {
    method: "POST",
    body: formData
  });
  if (!res.ok) throw new Error("Failed to upload image");
  const data = await res.json();
  return {
    ...data,
    image_url: `${API_BASE}${data.image_url}`
  };
}

export async function runFullAnalysis({ imagePath, modality, modelArchitecture, patientId }) {
  const formData = new FormData();
  formData.append("image_path", imagePath);
  formData.append("modality", modality);
  formData.append("model_architecture", modelArchitecture || "resnet50");
  if (patientId) formData.append("patient_id", patientId);

  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: "POST",
    body: formData
  });
  if (!res.ok) throw new Error("Analysis failed");
  const data = await res.json();
  
  // Format URLs with API_BASE
  if (data.original_image_url && !data.original_image_url.startsWith("http")) {
    data.original_image_url = `${API_BASE}${data.original_image_url}`;
  }
  if (data.explainability?.overlay_url && !data.explainability.overlay_url.startsWith("http")) {
    data.explainability.overlay_url = `${API_BASE}${data.explainability.overlay_url}`;
  }
  if (data.explainability?.heatmap_url && !data.explainability.heatmap_url.startsWith("http")) {
    data.explainability.heatmap_url = `${API_BASE}${data.explainability.heatmap_url}`;
  }
  if (data.explainability?.comparison_url && !data.explainability.comparison_url.startsWith("http")) {
    data.explainability.comparison_url = `${API_BASE}${data.explainability.comparison_url}`;
  }
  if (data.segmentation?.mask_url && !data.segmentation.mask_url.startsWith("http")) {
    data.segmentation.mask_url = `${API_BASE}${data.segmentation.mask_url}`;
  }
  if (data.segmentation?.overlay_url && !data.segmentation.overlay_url.startsWith("http")) {
    data.segmentation.overlay_url = `${API_BASE}${data.segmentation.overlay_url}`;
  }
  
  return data;
}

export async function fetchHistory() {
  const res = await fetch(`${API_BASE}/api/history`);
  if (!res.ok) throw new Error("Failed to fetch history");
  const data = await res.json();
  return data.history.map(item => ({
    ...item,
    image_url: item.image_url?.startsWith("http") ? item.image_url : `${API_BASE}${item.image_url}`,
    overlay_url: item.overlay_url?.startsWith("http") ? item.overlay_url : `${API_BASE}${item.overlay_url}`
  }));
}

export async function fetchMetrics() {
  const res = await fetch(`${API_BASE}/api/metrics`);
  if (!res.ok) throw new Error("Failed to fetch metrics");
  return await res.json();
}
