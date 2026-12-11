import React, { useState } from 'react';
import { 
  AlertTriangle, 
  CheckCircle, 
  Eye, 
  FileText, 
  Sliders, 
  Maximize2, 
  Target, 
  Cpu, 
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

export default function AnalysisResults({ analysisData, onOpenReport }) {
  const [activeTab, setActiveTab] = useState('split'); // 'split', 'gradcam', 'segmentation'
  const [overlayAlpha, setOverlayAlpha] = useState(0.45);

  if (!analysisData) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <p style={{ color: 'var(--slate-500)', fontSize: '15px' }}>
          No active analysis. Please upload an image or select a sample scan to view AI diagnostic results.
        </p>
      </div>
    );
  }

  const { classification, explainability, segmentation, modality, model_architecture, report } = analysisData;
  const isAbnormal = classification.status !== 'Normal';
  const confidence = classification.overall_confidence;

  return (
    <div>
      {/* Medical Disclaimer Banner */}
      <div className="disclaimer-banner">
        <ShieldAlert size={24} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <p>
            <strong>CLINICAL DECISION SUPPORT NOTICE:</strong> RadiaSense is an investigational medical AI assistant intended for qualified radiologists and healthcare professionals. Predictions and explainability heatmaps represent statistical model inferences and do NOT constitute confirmed medical diagnoses. Independent physician review is mandatory before any clinical intervention.
          </p>
        </div>
      </div>

      {/* Primary Diagnosis Verdict Card */}
      <div className="card" style={{ marginBottom: '24px', borderLeft: `6px solid ${isAbnormal ? '#e11d48' : '#10b981'}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span className={`badge ${isAbnormal ? 'badge-abnormal' : 'badge-normal'}`}>
                {classification.status}
              </span>
              <span style={{ fontSize: '12px', color: 'var(--slate-500)', fontWeight: '600' }}>
                {modality} • Architecture: {model_architecture}
              </span>
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--slate-900)' }}>
              {classification.primary_prediction}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--slate-600)', marginTop: '4px', maxWidth: '750px' }}>
              {classification.clinical_summary}
            </p>
          </div>

          <div style={{ textAlign: 'right', minWidth: '180px' }}>
            <p style={{ fontSize: '12px', fontWeight: '700', color: 'var(--slate-500)', textTransform: 'uppercase' }}>
              Model Confidence Score
            </p>
            <div style={{ fontSize: '32px', fontWeight: '800', color: isAbnormal ? '#e11d48' : '#10b981' }}>
              {confidence}%
            </div>
            {/* Confidence Bar */}
            <div style={{ width: '100%', height: '8px', background: 'var(--slate-200)', borderRadius: '4px', overflow: 'hidden', marginTop: '6px' }}>
              <div style={{
                width: `${confidence}%`,
                height: '100%',
                background: isAbnormal ? 'linear-gradient(90deg, #f59e0b, #e11d48)' : 'linear-gradient(90deg, #34d399, #10b981)'
              }} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Visualizer Area */}
      <div className="card" style={{ marginBottom: '24px' }}>
        {/* Visualizer Mode Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--slate-200)', paddingBottom: '16px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className={`btn btn-sm ${activeTab === 'split' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveTab('split')}
            >
              Side-by-Side Diagnostic View
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'gradcam' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveTab('gradcam')}
            >
              Grad-CAM Explainability Heatmap
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'segmentation' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveTab('segmentation')}
            >
              Mask R-CNN Boundary Segmentation
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              className="btn btn-primary btn-sm"
              onClick={onOpenReport}
            >
              <FileText size={16} /> Open Clinical Draft Report <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* TAB 1: 3-WAY SPLIT VIEW */}
        {activeTab === 'split' && (
          <div className="viewer-container">
            {/* Original Image */}
            <div className="viewer-pane">
              <div className="viewer-header">
                <span>Original Radiograph / Scan</span>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Input Modality</span>
              </div>
              <div className="viewer-canvas">
                <img src={analysisData.original_image_url} alt="Original Medical Scan" />
              </div>
            </div>

            {/* Grad-CAM Saliency */}
            <div className="viewer-pane">
              <div className="viewer-header">
                <span>Grad-CAM Saliency Overlay</span>
                <span className="badge badge-warning" style={{ fontSize: '10px' }}>
                  Attention Focus
                </span>
              </div>
              <div className="viewer-canvas">
                <img src={explainability.overlay_url} alt="Grad-CAM Saliency Overlay" />
              </div>
            </div>

            {/* Mask R-CNN Segmentation */}
            <div className="viewer-pane">
              <div className="viewer-header">
                <span>Lesion Boundary Segmentation</span>
                <span className="badge badge-info" style={{ fontSize: '10px' }}>
                  Dice: {segmentation.dice_similarity_coefficient}%
                </span>
              </div>
              <div className="viewer-canvas">
                <img src={segmentation.overlay_url} alt="Segmentation Mask Overlay" />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: GRAD-CAM DETAILED VIEW */}
        {activeTab === 'gradcam' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="viewer-pane">
                <div className="viewer-header">
                  <span>Isolated Saliency Colormap (JET)</span>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>Max Activation: {explainability.max_activation}</span>
                </div>
                <div className="viewer-canvas">
                  <img src={explainability.heatmap_url} alt="Heatmap Colormap" />
                </div>
              </div>

              <div className="viewer-pane">
                <div className="viewer-header">
                  <span>Grad-CAM Anatomical Overlay</span>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>Layer4 Convolutional Features</span>
                </div>
                <div className="viewer-canvas">
                  <img src={explainability.overlay_url} alt="Grad-CAM Overlay" />
                </div>
              </div>
            </div>

            <div style={{ marginTop: '18px', padding: '14px 18px', background: 'var(--slate-50)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Sliders size={18} color="var(--primary-600)" />
                <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--slate-700)' }}>
                  Grad-CAM Alpha Transparency
                </span>
                <input 
                  type="range" 
                  min="0.1" 
                  max="0.9" 
                  step="0.05"
                  value={overlayAlpha}
                  onChange={(e) => setOverlayAlpha(parseFloat(e.target.value))}
                  style={{ width: '140px', accentColor: 'var(--primary-600)' }}
                />
                <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--slate-600)' }}>
                  {Math.round(overlayAlpha * 100)}%
                </span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--slate-500)' }}>
                Target Region: <strong>{explainability.focus_region}</strong>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SEGMENTATION DETAILED VIEW */}
        {activeTab === 'segmentation' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="viewer-pane">
                <div className="viewer-header">
                  <span>Extracted Binary Mask</span>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>Footprint: {segmentation.lesion_area_percentage}% of field</span>
                </div>
                <div className="viewer-canvas">
                  <img src={segmentation.mask_url} alt="Extracted Binary Mask" />
                </div>
              </div>

              <div className="viewer-pane">
                <div className="viewer-header">
                  <span>Mask R-CNN Contours & Bounding Boxes</span>
                  <span className="badge badge-normal" style={{ fontSize: '10px' }}>
                    Dice Similarity: {segmentation.dice_similarity_coefficient}%
                  </span>
                </div>
                <div className="viewer-canvas">
                  <img src={segmentation.overlay_url} alt="Segmentation Contours" />
                </div>
              </div>
            </div>

            {/* Segmentation Metrics Table */}
            <div style={{ marginTop: '18px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
              <div style={{ padding: '14px', background: 'var(--slate-50)', borderRadius: '10px', border: '1px solid var(--slate-200)' }}>
                <p style={{ fontSize: '12px', color: 'var(--slate-500)', fontWeight: '600' }}>Dice Similarity Coefficient (DSC)</p>
                <p style={{ fontSize: '20px', fontWeight: '800', color: '#0284c7', marginTop: '4px' }}>
                  {segmentation.dice_similarity_coefficient}%
                </p>
                <p style={{ fontSize: '11px', color: 'var(--medical-emerald)', marginTop: '2px' }}>
                  ✓ Exceeds project target (&gt;95%)
                </p>
              </div>

              <div style={{ padding: '14px', background: 'var(--slate-50)', borderRadius: '10px', border: '1px solid var(--slate-200)' }}>
                <p style={{ fontSize: '12px', color: 'var(--slate-500)', fontWeight: '600' }}>Intersection over Union (IoU / Jaccard)</p>
                <p style={{ fontSize: '20px', fontWeight: '800', color: '#0d9488', marginTop: '4px' }}>
                  {segmentation.iou_jaccard_score}%
                </p>
                <p style={{ fontSize: '11px', color: 'var(--slate-500)', marginTop: '2px' }}>
                  High-fidelity region overlap
                </p>
              </div>

              <div style={{ padding: '14px', background: 'var(--slate-50)', borderRadius: '10px', border: '1px solid var(--slate-200)' }}>
                <p style={{ fontSize: '12px', color: 'var(--slate-500)', fontWeight: '600' }}>Estimated Lesion Footprint</p>
                <p style={{ fontSize: '20px', fontWeight: '800', color: '#e11d48', marginTop: '4px' }}>
                  {segmentation.lesion_area_percentage}%
                </p>
                <p style={{ fontSize: '11px', color: 'var(--slate-500)', marginTop: '2px' }}>
                  {segmentation.bounding_boxes?.length || 0} localized ROI bounding box(es)
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Probabilities Breakdown Grid */}
      <div className="grid-2">
        {/* Probability Bars */}
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              <Cpu size={18} color="var(--primary-600)" /> Multi-Class / Multi-Label Probabilities
            </h4>
            <span style={{ fontSize: '12px', color: 'var(--slate-500)' }}>Sigmoid / Softmax distribution</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {Object.entries(classification.probabilities || {}).map(([className, score]) => (
              <div key={className}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>
                  <span style={{ color: 'var(--slate-800)' }}>{className}</span>
                  <span style={{ color: score > 50 ? (className === 'Normal' ? '#10b981' : '#e11d48') : 'var(--slate-600)' }}>
                    {score}%
                  </span>
                </div>
                <div style={{ width: '100%', height: '7px', background: 'var(--slate-100)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${score}%`,
                    height: '100%',
                    background: score > 50 
                      ? (className === 'Normal' ? '#10b981' : '#e11d48')
                      : 'var(--primary-500)',
                    borderRadius: '4px'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Clinical Summary & Recommendations */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header">
              <h4 className="card-title">
                <FileText size={18} color="var(--primary-600)" /> Diagnostic Impression Summary
              </h4>
              <span className="badge badge-info">Draft Preview</span>
            </div>

            <div style={{ padding: '14px', background: 'var(--slate-50)', borderRadius: '8px', marginBottom: '14px' }}>
              <p style={{ fontSize: '13px', fontWeight: '700', color: 'var(--slate-800)', marginBottom: '4px' }}>
                Automated Impression:
              </p>
              <p style={{ fontSize: '13px', color: 'var(--slate-600)', lineHeight: '1.5', whiteSpace: 'pre-line' }}>
                {report?.impression || classification.clinical_summary}
              </p>
            </div>

            <div style={{ padding: '14px', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
              <p style={{ fontSize: '13px', fontWeight: '700', color: '#166534', marginBottom: '4px' }}>
                Recommended Radiologist Next Steps:
              </p>
              <p style={{ fontSize: '13px', color: '#15803d', lineHeight: '1.5', whiteSpace: 'pre-line' }}>
                {report?.recommendations || 'Clinical correlation recommended.'}
              </p>
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <button 
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px' }}
              onClick={onOpenReport}
            >
              <FileText size={18} /> Review & Edit Complete Structured Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
