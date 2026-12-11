import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  ExternalLink, 
  Calendar, 
  Eye, 
  Layers,
  ArrowUpRight
} from 'lucide-react';

export default function AnalysisHistory({ history = [], onSelectScan }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [modalityFilter, setModalityFilter] = useState('All');

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.prediction.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.modality.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesModality = modalityFilter === 'All' || item.modality === modalityFilter;
    return matchesSearch && matchesModality;
  });

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--slate-900)' }}>
            Patient Imaging Analysis History
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--slate-600)', marginTop: '4px' }}>
            Comprehensive diagnostic audit trail of past X-ray and MRI evaluations.
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="card" style={{ marginBottom: '20px', padding: '16px 20px' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
            <input
              type="text"
              placeholder="Search by diagnosis, study ID, or pathology..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px 9px 38px',
                borderRadius: '8px',
                border: '1px solid var(--slate-300)',
                fontSize: '14px'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {['All', 'Chest X-Ray', 'Brain MRI'].map((m) => (
              <button
                key={m}
                className={`btn btn-sm ${modalityFilter === m ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setModalityFilter(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
          <thead>
            <tr style={{ background: 'var(--slate-50)', borderBottom: '1px solid var(--slate-200)', color: 'var(--slate-600)' }}>
              <th style={{ padding: '14px 20px', fontWeight: '700' }}>Study / Scan</th>
              <th style={{ padding: '14px 16px', fontWeight: '700' }}>Study ID</th>
              <th style={{ padding: '14px 16px', fontWeight: '700' }}>Modality</th>
              <th style={{ padding: '14px 16px', fontWeight: '700' }}>AI Prediction</th>
              <th style={{ padding: '14px 16px', fontWeight: '700' }}>Confidence</th>
              <th style={{ padding: '14px 16px', fontWeight: '700' }}>Timestamp</th>
              <th style={{ padding: '14px 20px', fontWeight: '700', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredHistory.map((item, idx) => (
              <tr 
                key={item.id || idx}
                style={{ 
                  borderBottom: '1px solid var(--slate-100)',
                  transition: 'background 0.15s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '12px 20px' }}>
                  <img 
                    src={item.image_url} 
                    alt="Scan thumbnail" 
                    style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover', background: '#000' }}
                  />
                </td>
                <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: '700', color: 'var(--slate-700)' }}>
                  {item.id}
                </td>
                <td style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--slate-800)' }}>
                  {item.modality}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <span className={`badge ${item.status === 'Normal' ? 'badge-normal' : 'badge-abnormal'}`}>
                    {item.prediction}
                  </span>
                </td>
                <td style={{ padding: '12px 16px', fontWeight: '700', color: item.status === 'Normal' ? '#059669' : '#e11d48' }}>
                  {item.confidence}%
                </td>
                <td style={{ padding: '12px 16px', color: 'var(--slate-500)', fontSize: '12px' }}>
                  {item.date}
                </td>
                <td style={{ padding: '12px 20px', textAlign: 'right' }}>
                  <button 
                    className="btn btn-outline btn-sm"
                    onClick={() => onSelectScan(item)}
                  >
                    <Eye size={14} /> Open Scan
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredHistory.length === 0 && (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--slate-500)' }}>
            No analysis records match your query.
          </div>
        )}
      </div>
    </div>
  );
}
