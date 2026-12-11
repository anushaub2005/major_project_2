import React, { useState, useEffect } from 'react';
import { 
  Upload, 
  FileUp, 
  Check, 
  Image as ImageIcon, 
  Cpu, 
  Sliders, 
  Play, 
  RefreshCw,
  Sparkles,
  Info
} from 'lucide-react';
import { fetchSamples, uploadImageFile, runFullAnalysis } from '../services/api';

export default function ImageUpload({ onAnalysisComplete }) {
  const [samples, setSamples] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedImagePath, setSelectedImagePath] = useState(null);
  
  const [modality, setModality] = useState('Chest X-Ray');
  const [modelArchitecture, setModelArchitecture] = useState('resnet50');
  const [windowPreset, setWindowPreset] = useState('lung');
  const [patientId, setPatientId] = useState('');
  
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    loadSamples();
  }, []);

  async function loadSamples() {
    try {
      const data = await fetchSamples();
      setSamples(data);
    } catch (err) {
      console.warn('Could not load samples from backend:', err);
    }
  }

  function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setSelectedImagePath(null);
      setError(null);
      
      // Auto-detect modality
      if (file.name.toLowerCase().includes('mri') || file.name.toLowerCase().includes('brain')) {
        setModality('Brain MRI');
        setWindowPreset('brain');
      } else {
        setModality('Chest X-Ray');
        setWindowPreset('lung');
      }
    }
  }

  function handleSelectSample(sample) {
    setSelectedFile(null);
    setPreviewUrl(sample.url);
    setSelectedImagePath(sample.file_path);
    setModality(sample.modality);
    setWindowPreset(sample.modality === 'Chest X-Ray' ? 'lung' : 'brain');
    setError(null);
  }

  async function handleAnalyze() {
    if (!previewUrl && !selectedFile && !selectedImagePath) {
      setError('Please select or upload a medical scan image first.');
      return;
    }

    try {
      setIsAnalyzing(true);
      setError(null);

      let targetImagePath = selectedImagePath;

      // If user uploaded a local file, upload it to the backend first
      if (selectedFile && !targetImagePath) {
        setAnalysisStep('Uploading & preprocessing imaging array...');
        const uploadRes = await uploadImageFile(selectedFile, modality);
        targetImagePath = uploadRes.saved_path;
      }

      setAnalysisStep('Deep feature extraction & multi-label classification...');
      await new Promise(r => setTimeout(r, 600));

      setAnalysisStep('Computing Grad-CAM saliency activation gradients...');
      await new Promise(r => setTimeout(r, 600));

      setAnalysisStep('Executing Mask R-CNN abnormality boundary segmentation...');
      await new Promise(r => setTimeout(r, 600));

      setAnalysisStep('Synthesizing structured draft clinical radiology report...');
      
      const analysisResult = await runFullAnalysis({
        imagePath: targetImagePath,
        modality,
        modelArchitecture,
        patientId: patientId || undefined
      });

      onAnalysisComplete(analysisResult);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to complete analysis. Ensure FastAPI backend is running.');
    } finally {
      setIsAnalyzing(false);
      setAnalysisStep('');
    }
  }

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--slate-900)' }}>
          Diagnostic Image Ingestion & AI Analysis
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--slate-600)', marginTop: '4px' }}>
          Upload high-resolution medical imaging (PNG, JPEG, DICOM) or select from certified clinical sample benchmarks.
        </p>
      </div>

      {error && (
        <div style={{ 
          background: '#fff1f2', 
          border: '1px solid #fecdd3', 
          color: '#9f1239', 
          padding: '12px 18px', 
          borderRadius: '10px', 
          fontSize: '13px', 
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <Info size={18} /> {error}
        </div>
      )}

      {/* Quick Select Curated Samples */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-header" style={{ marginBottom: '14px' }}>
          <h4 className="card-title">
            <Sparkles size={18} color="var(--primary-600)" /> Curated Medical Sample Cohort
          </h4>
          <span style={{ fontSize: '12px', color: 'var(--slate-500)' }}>
            Instant evaluation without manual file upload
          </span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(135px, 1fr))',
          gap: '12px'
        }}>
          {samples.map((s) => (
            <div
              key={s.id}
              onClick={() => handleSelectSample(s)}
              style={{
                border: previewUrl === s.url ? '2px solid var(--primary-600)' : '1px solid var(--slate-200)',
                background: previewUrl === s.url ? 'var(--primary-50)' : '#ffffff',
                borderRadius: '10px',
                padding: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                textAlign: 'center'
              }}
            >
              <img 
                src={s.url} 
                alt={s.title}
                style={{ width: '100%', height: '85px', objectFit: 'cover', borderRadius: '6px', background: '#000' }}
              />
              <p style={{ fontSize: '11px', fontWeight: '700', color: 'var(--slate-800)', marginTop: '6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {s.title}
              </p>
              <span style={{ fontSize: '10px', color: s.modality === 'Chest X-Ray' ? '#0284c7' : '#0891b2', fontWeight: '600' }}>
                {s.modality}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Form & Preview Grid */}
      <div className="grid-2">
        {/* Left Column: Upload & Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Upload Dropzone */}
          <div className="card">
            <label className="dropzone" style={{ display: 'block' }}>
              <input 
                type="file" 
                accept=".png,.jpg,.jpeg,.dcm" 
                style={{ display: 'none' }} 
                onChange={handleFileSelect}
              />
              <div style={{ 
                width: '52px', 
                height: '52px', 
                borderRadius: '50%', 
                background: 'var(--primary-100)', 
                color: 'var(--primary-600)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                margin: '0 auto 12px'
              }}>
                <FileUp size={26} />
              </div>
              <p style={{ fontSize: '15px', fontWeight: '700', color: 'var(--slate-800)', marginBottom: '4px' }}>
                Choose medical image or drop file here
              </p>
              <p style={{ fontSize: '12px', color: 'var(--slate-500)' }}>
                Supports standard PNG, JPEG or raw DICOM (.dcm) files
              </p>
              {selectedFile && (
                <div style={{ marginTop: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#dbeafe', color: '#1e40af', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                  <Check size={14} /> Selected: {selectedFile.name}
                </div>
              )}
            </label>
          </div>

          {/* Configuration Parameters */}
          <div className="card">
            <h4 className="card-title" style={{ marginBottom: '16px' }}>
              <Sliders size={18} color="var(--primary-600)" /> Diagnostic Pipeline Parameters
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Modality Selector */}
              <div>
                <label style={{ fontSize: '13px', fontWeight: '700', color: 'var(--slate-700)', display: 'block', marginBottom: '6px' }}>
                  Target Modality
                </label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {['Chest X-Ray', 'Brain MRI'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`btn ${modality === m ? 'btn-primary' : 'btn-outline'}`}
                      style={{ flex: 1, padding: '10px' }}
                      onClick={() => {
                        setModality(m);
                        setWindowPreset(m === 'Chest X-Ray' ? 'lung' : 'brain');
                      }}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Architecture Selector */}
              <div>
                <label style={{ fontSize: '13px', fontWeight: '700', color: 'var(--slate-700)', display: 'block', marginBottom: '6px' }}>
                  Deep Learning Architecture
                </label>
                <select
                  value={modelArchitecture}
                  onChange={(e) => setModelArchitecture(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--slate-300)',
                    fontSize: '14px',
                    background: '#ffffff'
                  }}
                >
                  <option value="resnet50">ResNet-50 (Recommended - Pretrained ImageNet + Fine-tuned)</option>
                  <option value="vgg16">VGG-16 (16-Layer Deep Convolutional Network)</option>
                  <option value="vit">Vision Transformer (ViT-B/16 Self-Attention)</option>
                </select>
              </div>

              {/* DICOM Window Preset */}
              <div>
                <label style={{ fontSize: '13px', fontWeight: '700', color: 'var(--slate-700)', display: 'block', marginBottom: '6px' }}>
                  Hounsfield HU Windowing Preset (DICOM)
                </label>
                <select
                  value={windowPreset}
                  onChange={(e) => setWindowPreset(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--slate-300)',
                    fontSize: '14px',
                    background: '#ffffff'
                  }}
                >
                  <option value="lung">Pulmonary Lung Window (Center: -600 HU, Width: 1500 HU)</option>
                  <option value="brain">Brain Window (Center: 40 HU, Width: 80 HU)</option>
                  <option value="mediastinum">Mediastinum Soft Tissue (Center: 50 HU, Width: 350 HU)</option>
                  <option value="bone">Bone Cortex Window (Center: 400 HU, Width: 1800 HU)</option>
                </select>
              </div>

              {/* Patient Identifier */}
              <div>
                <label style={{ fontSize: '13px', fontWeight: '700', color: 'var(--slate-700)', display: 'block', marginBottom: '6px' }}>
                  Patient Identifier / Accession (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. PT-94102-CHEST"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--slate-300)',
                    fontSize: '14px'
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Image Preview & Live Analysis Action */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div className="card-header">
              <h4 className="card-title">
                <ImageIcon size={18} color="var(--primary-600)" /> Study Preview Canvas
              </h4>
              <span className="badge badge-info">{modality}</span>
            </div>

            <div style={{
              flex: 1,
              background: '#090d16',
              borderRadius: '10px',
              minHeight: '360px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              position: 'relative'
            }}>
              {previewUrl ? (
                <img 
                  src={previewUrl} 
                  alt="Preview" 
                  style={{ maxWidth: '100%', maxHeight: '380px', objectFit: 'contain' }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--slate-500)' }}>
                  <ImageIcon size={48} style={{ opacity: 0.3, marginBottom: '12px' }} />
                  <p style={{ fontSize: '14px' }}>No medical image selected</p>
                  <p style={{ fontSize: '12px', opacity: 0.7 }}>Select a sample above or upload a DICOM/PNG file</p>
                </div>
              )}

              {/* Progress Overlay during analysis */}
              {isAnalyzing && (
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(15, 23, 42, 0.88)',
                  backdropFilter: 'blur(4px)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  padding: '24px',
                  textAlign: 'center'
                }}>
                  <div style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '50%',
                    border: '4px solid rgba(255, 255, 255, 0.15)',
                    borderTopColor: 'var(--primary-400)',
                    animation: 'spin 1s linear infinite',
                    marginBottom: '18px'
                  }} />
                  <h4 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '8px' }}>
                    AI Clinical Decision Pipeline Running
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--primary-200)', maxWidth: '320px' }}>
                    {analysisStep}
                  </p>
                </div>
              )}
            </div>

            <div style={{ marginTop: '20px' }}>
              <button
                className="btn btn-primary"
                style={{ width: '100%', padding: '14px', fontSize: '16px' }}
                disabled={!previewUrl || isAnalyzing}
                onClick={handleAnalyze}
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" /> Analyzing Image...
                  </>
                ) : (
                  <>
                    <Play size={18} /> Run AI Analysis & Explainability
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
