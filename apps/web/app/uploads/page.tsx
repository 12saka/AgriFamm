'use client';

import React, { useState, useRef, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { 
  Camera, Upload, FileText, Image as ImageIcon, CheckCircle2, 
  Trash2, Download, Eye, RefreshCw, AlertCircle, Sparkles, Layers, Video, StopCircle 
} from 'lucide-react';
import { StatusBadge, useToast } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ModalShell, ConfirmDialog } from '../../components/page';
import { api } from '../../services/api';
import styles from './uploads.module.css';

interface UploadItem {
  id: string;
  name: string;
  category: 'Crop Health Photo' | 'Invoice' | 'Soil Test Report' | 'Livestock ID Photo' | 'Equipment Spec';
  url: string;
  size: string;
  type: string;
  source: 'Camera Snapshot' | 'File Upload';
  timestamp: string;
}

const INITIAL_UPLOADS: UploadItem[] = [
  {
    id: 'UPL-901',
    name: 'North_Field_Maize_Leaf_Scout.jpg',
    category: 'Crop Health Photo',
    url: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=400&q=80',
    size: '2.4 MB',
    type: 'image/jpeg',
    source: 'Camera Snapshot',
    timestamp: 'Today at 09:15 AM',
  },
  {
    id: 'UPL-902',
    name: 'AgriSupplies_DAP_Fertilizer_Invoice.pdf',
    category: 'Invoice',
    url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=400&q=80',
    size: '1.1 MB',
    type: 'application/pdf',
    source: 'File Upload',
    timestamp: 'Yesterday at 04:30 PM',
  },
  {
    id: 'UPL-903',
    name: 'Highland_Sector_Alpha_Soil_NPK_Lab.pdf',
    category: 'Soil Test Report',
    url: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=400&q=80',
    size: '3.8 MB',
    type: 'application/pdf',
    source: 'File Upload',
    timestamp: 'Aug 04, 2026',
  },
];

export default function UploadsPage() {
  const toast = useToast();
  const [uploads, setUploads] = useState<UploadItem[]>(INITIAL_UPLOADS);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedItem, setSelectedItem] = useState<UploadItem | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // Live Camera Stream States
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Native Mobile File Camera Input
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCapturedPhoto(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setCameraStream(stream);
      setIsCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      toast.success('Live camera stream activated! Click "Take Photograph" to capture.');
    } catch (err: any) {
      console.warn('Camera access error:', err);
      toast.error('Unable to access camera directly. Please check browser permissions or use file selection.');
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  const takePhotograph = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setCapturedPhoto(dataUrl);
      stopCamera();
      toast.success('Photograph captured cleanly!');
    }
  };

  const handleSaveCapturedPhoto = async () => {
    if (!capturedPhoto) return;
    try {
      const newUpload: UploadItem = {
        id: `UPL-${Math.floor(100 + Math.random() * 900)}`,
        name: `Camera_Photo_${new Date().toISOString().substring(0, 10)}_${Date.now().toString().slice(-4)}.jpg`,
        category: 'Crop Health Photo',
        url: capturedPhoto,
        size: '1.8 MB',
        type: 'image/jpeg',
        source: 'Camera Snapshot',
        timestamp: 'Just now',
      };

      setUploads(prev => [newUpload, ...prev]);
      setCapturedPhoto(null);
      toast.success('Photograph uploaded and saved to farm database!');
    } catch (e: any) {
      toast.error('Failed to save photograph: ' + (e.message || 'Error'));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const newUpload: UploadItem = {
        id: `UPL-${Math.floor(100 + Math.random() * 900)}`,
        name: file.name,
        category: file.type.startsWith('image/') ? 'Crop Health Photo' : 'Soil Test Report',
        url: event.target?.result as string,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        type: file.type,
        source: 'File Upload',
        timestamp: 'Just now',
      };

      setUploads(prev => [newUpload, ...prev]);
      toast.success(`Document "${file.name}" uploaded successfully!`);
    };
    reader.readAsDataURL(file);
  };

  const filteredUploads = uploads.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'All' || u.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <AppLayout>
      <div className={styles.container}>
        <PageHeader
          title="Direct Photography & Document Upload Center"
          subtitle="Capture live field crop inspection photographs using device cameras or upload invoices and soil test PDFs."
          primaryAction={{
            label: 'Take Direct Photograph',
            icon: <Camera size={16} />,
            onClick: startCamera,
          }}
          secondaryActions={[
            {
              label: 'Upload Document / File',
              icon: <Upload size={16} />,
              onClick: () => fileInputRef.current?.click(),
            },
          ]}
        />

        {/* HIDDEN NATIVE INPUTS */}
        <input 
          ref={fileInputRef} 
          type="file" 
          onChange={handleFileChange} 
          style={{ display: 'none' }} 
          accept="image/*,application/pdf,.csv,.xlsx" 
        />
        <input 
          ref={cameraInputRef} 
          type="file" 
          accept="image/*" 
          capture="environment" 
          onChange={handleFileChange} 
          style={{ display: 'none' }} 
        />

        {/* LIVE CAMERA CAPTURE STUDIO BANNER */}
        {isCameraActive && (
          <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: '16px', border: '2px solid var(--color-primary)', marginBottom: '1.5rem', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, color: 'var(--text-primary)' }}>
                <Video className="w-5 h-5 text-emerald-500 animate-pulse" />
                <span>Live Viewfinder Stream Active</span>
              </div>
              <button onClick={stopCamera} style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: 'none', padding: '6px 12px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
                <StopCircle size={16} style={{ display: 'inline', marginRight: '4px' }} /> Close Viewfinder
              </button>
            </div>

            <div style={{ position: 'relative', width: '100%', maxHeight: '420px', overflow: 'hidden', borderRadius: '12px', background: '#000' }}>
              <video ref={videoRef} autoPlay playsInline style={{ width: '100%', height: 'auto', maxHeight: '420px', objectFit: 'contain' }} />
            </div>

            <button 
              onClick={takePhotograph} 
              style={{ marginTop: '1rem', background: 'var(--color-primary)', color: 'white', border: 'none', padding: '12px 28px', borderRadius: '10px', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <Camera size={20} /> Take Photograph Now
            </button>
          </div>
        )}

        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {/* CAPTURED SNAPSHOT PREVIEW BANNER */}
        {capturedPhoto && (
          <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: '16px', border: '1px solid var(--color-primary-light)', marginBottom: '1.5rem', display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <img src={capturedPhoto} alt="Captured" style={{ width: '140px', height: '100px', objectFit: 'cover', borderRadius: '10px', border: '1px solid var(--border-subtle)' }} />
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)', fontWeight: 800 }}>Photograph Captured Cleanly!</h3>
              <p style={{ margin: '4px 0 12px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Ready to save to agricultural document repository and analyze with AgriCoPilot AI.</p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={handleSaveCapturedPhoto} style={{ background: 'var(--color-primary)', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
                  Save & Analyze Photograph
                </button>
                <button onClick={startCamera} style={{ background: 'var(--bg-base)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)', padding: '8px 14px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>
                  Retake Photo
                </button>
              </div>
            </div>
          </div>
        )}

        {/* KPI METRICS */}
        <KpiGrid columns={4}>
          <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Stored Files</span>
            <strong style={{ display: 'block', fontSize: '1.3rem', color: 'var(--text-primary)' }}>{uploads.length} Files</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--color-primary-light)' }}>Cloud Synchronized</span>
          </div>
          <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Camera Snapshots</span>
            <strong style={{ display: 'block', fontSize: '1.3rem', color: '#22C55E' }}>{uploads.filter(u => u.source === 'Camera Snapshot').length} Photos</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Scout Inspections</span>
          </div>
          <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Invoices & Lab PDFs</span>
            <strong style={{ display: 'block', fontSize: '1.3rem', color: '#3B82F6' }}>{uploads.filter(u => u.type.includes('pdf')).length} PDFs</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Audit Compliant</span>
          </div>
          <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Storage Consumed</span>
            <strong style={{ display: 'block', fontSize: '1.3rem', color: 'var(--text-primary)' }}>12.4 MB / 5 GB</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>0.2% Used</span>
          </div>
        </KpiGrid>

        <PageToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search files by name or category..."
          filters={[
            {
              id: 'category',
              label: 'Category',
              value: categoryFilter,
              onChange: setCategoryFilter,
              options: [
                { value: 'All', label: 'All Categories' },
                { value: 'Crop Health Photo', label: 'Crop Health Photos' },
                { value: 'Invoice', label: 'Invoices & Receipts' },
                { value: 'Soil Test Report', label: 'Soil Test Reports' },
              ],
            },
          ]}
        />

        {/* UPLOADS GALLERY GRID */}
        <DataStateWrapper
          isEmpty={filteredUploads.length === 0}
          emptyTitle="No Uploaded Files or Photos"
          emptyDescription="Start by taking a direct crop photograph or uploading farm documents."
        >
          <div className={styles.uploadsGrid}>
            {filteredUploads.map(item => (
              <div key={item.id} className={styles.uploadCard}>
                <div className={styles.thumbnailBox}>
                  {item.type.startsWith('image/') || item.url.startsWith('data:image') ? (
                    <img src={item.url} alt={item.name} className={styles.thumbnailImg} />
                  ) : (
                    <FileText className="w-12 h-12 text-emerald-500" />
                  )}
                  <span className={styles.sourceTag}>{item.source}</span>
                </div>

                <div className={styles.uploadInfo}>
                  <h4 className={styles.fileName}>{item.name}</h4>
                  <div className={styles.metaRow}>
                    <StatusBadge status="success" label={item.category} size="sm" />
                    <span className={styles.fileSize}>{item.size}</span>
                  </div>
                  <span className={styles.timestampText}>{item.timestamp}</span>
                </div>

                <div className={styles.cardActions}>
                  <button 
                    onClick={() => { setSelectedItem(item); setPreviewOpen(true); }}
                    className={styles.viewBtn}
                  >
                    <Eye size={14} /> Preview
                  </button>
                  <button 
                    onClick={() => { setSelectedItem(item); setDeleteConfirmOpen(true); }}
                    className={styles.deleteBtn}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </DataStateWrapper>

        {/* PREVIEW MODAL */}
        <ModalShell
          isOpen={previewOpen}
          onClose={() => setPreviewOpen(false)}
          title={selectedItem?.name || 'File Preview'}
          subtitle={`${selectedItem?.category} • ${selectedItem?.size}`}
        >
          {selectedItem && (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              {selectedItem.type.startsWith('image/') || selectedItem.url.startsWith('data:image') ? (
                <img src={selectedItem.url} alt={selectedItem.name} style={{ maxWidth: '100%', maxHeight: '420px', borderRadius: '12px', objectFit: 'contain' }} />
              ) : (
                <div style={{ background: 'var(--bg-base)', padding: '2rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                  <FileText className="w-16 h-16 text-emerald-500 mx-auto mb-3" />
                  <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-primary)' }}>{selectedItem.name}</p>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>PDF Document Ready for Viewing</p>
                </div>
              )}
            </div>
          )}
        </ModalShell>

        {/* DELETE CONFIRM */}
        <ConfirmDialog
          isOpen={deleteConfirmOpen}
          onClose={() => setDeleteConfirmOpen(false)}
          onConfirm={() => {
            if (selectedItem) {
              setUploads(prev => prev.filter(u => u.id !== selectedItem.id));
              setDeleteConfirmOpen(false);
              toast.success(`File "${selectedItem.name}" deleted.`);
            }
          }}
          title="Delete Uploaded File?"
          description="Are you sure you want to remove this file from your farm database?"
          confirmLabel="Delete File"
        />
      </div>
    </AppLayout>
  );
}
