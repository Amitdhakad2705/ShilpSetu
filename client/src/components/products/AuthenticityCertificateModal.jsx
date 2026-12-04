import React, { useMemo } from 'react';
import { ShieldCheck, X, Printer, Copy, MapPin, Award, Sparkles } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

// Deterministic visual provenance QR matrix from Verification ID
const buildMatrix = (seedText) => {
  const size = 15;
  const cells = [];
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 4 && c < 4;
      const inTopRight = r < 4 && c >= size - 4;
      const inBottomLeft = r >= size - 4 && c < 4;

      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r < 4 ? r : r - (size - 4);
        const lc = c < 4 ? c : c - (size - 4);
        const border = lr === 0 || lr === 3 || lc === 0 || lc === 3 || (lr === 1 && lc === 1) || (lr === 2 && lc === 2);
        if (border) cells.push(`${r}-${c}`);
      } else {
        const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 7 + c * 13)) & 1;
        if (bit === 1) cells.push(`${r}-${c}`);
      }
    }
  }
  return { size, cells };
};

const AuthenticityCertificateModal = ({ isOpen, onClose, product, artisan, regionLabel }) => {
  const { success } = useToast();

  const certId = useMemo(() => {
    const rawId = String(product?._id || product?.id || '000001').slice(-6).toUpperCase();
    const yr = product?.createdAt ? new Date(product.createdAt).getFullYear() : new Date().getFullYear();
    return `SS-GI-${yr}-${rawId}`;
  }, [product]);

  const matrix = useMemo(() => buildMatrix(certId), [certId]);

  if (!isOpen || !product) return null;

  const artisanName = artisan?.displayName || artisan?.name || 'Verified Master Artisan';

  const handleCopyId = () => {
    navigator.clipboard?.writeText(certId);
    success(`Verification ID ${certId} copied!`);
  };

  return (
    <div className="cert-modal-overlay" onClick={onClose}>
      <div className="cert-modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="cert-close-btn" onClick={onClose} aria-label="Close certificate">
          <X size={20} />
        </button>

        <div className="cert-inner-frame">
          <div className="cert-emblem-row">
            <img src="/logo.svg" alt="ShilpSetu" className="cert-logo-sm" />
            <span className="cert-official-pill">
              <ShieldCheck size={14} /> DIGITAL HERITAGE PROVENANCE CERTIFICATE
            </span>
          </div>

          <h2 className="cert-title">Certificate of Craft Authenticity</h2>
          <p className="cert-subtitle">
            This authenticates that the handicraft below is crafted by a verified Indian artisan studio under ShilpSetu Quality Governance.
          </p>

          <div className="cert-body-grid">
            <div className="cert-meta-col">
              <div className="cert-field">
                <span className="cert-field-label">VERIFICATION ID</span>
                <strong className="cert-id-code">{certId}</strong>
              </div>
              <div className="cert-field">
                <span className="cert-field-label">CRAFT CREATION</span>
                <strong>{product.title}</strong>
              </div>
              <div className="cert-field">
                <span className="cert-field-label">HERITAGE CATEGORY & ORIGIN</span>
                <span className="cert-val-line">
                  <Sparkles size={13} color="var(--color-gold-dark)" /> {product.category} •{' '}
                  <MapPin size={13} color="var(--color-primary)" /> {regionLabel || product.region || 'India'}
                </span>
              </div>
              <div className="cert-field">
                <span className="cert-field-label">MASTER ARTISAN / STUDIO</span>
                <span className="cert-val-line">
                  <Award size={13} color="var(--color-gold-dark)" /> {artisanName}
                </span>
              </div>
              {product.materials?.length > 0 && (
                <div className="cert-field">
                  <span className="cert-field-label">VERIFIED MATERIALS</span>
                  <span>{product.materials.join(', ')}</span>
                </div>
              )}
            </div>

            <div className="cert-qr-col">
              <div className="cert-qr-box">
                <svg viewBox={`0 0 ${matrix.size} ${matrix.size}`} className="cert-qr-svg" aria-label={`Verification QR ${certId}`}>
                  <rect width={matrix.size} height={matrix.size} fill="#FFFFFF" />
                  {matrix.cells.map((key) => {
                    const [r, c] = key.split('-').map(Number);
                    return <rect key={key} x={c} y={r} width="0.92" height="0.92" fill="#201712" />;
                  })}
                </svg>
              </div>
              <span className="cert-qr-caption">Provenance Seal • ShilpSetu Registry</span>
            </div>
          </div>

          <div className="cert-actions-row">
            <button type="button" onClick={handleCopyId} className="btn btn-secondary btn-sm">
              <Copy size={14} /> Copy ID
            </button>
            <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm">
              <Printer size={14} /> Print / Save Certificate
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .cert-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(20, 14, 10, 0.7);
          backdrop-filter: blur(4px);
          z-index: 1300;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .cert-modal-card {
          position: relative;
          width: 100%;
          max-width: 640px;
          background: var(--color-bg-card);
          color: var(--color-text-main);
          border-radius: var(--radius-xl);
          padding: 16px;
          box-shadow: 0 24px 50px rgba(0, 0, 0, 0.4);
        }
        .cert-close-btn {
          position: absolute;
          top: 22px;
          right: 22px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid var(--color-border);
          background: var(--color-bg-main);
          color: var(--color-text-main);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 2;
        }
        .cert-inner-frame {
          border: 2px solid var(--color-gold);
          border-radius: var(--radius-lg);
          padding: 24px 22px;
          background: linear-gradient(180deg, rgba(196, 151, 70, 0.07) 0%, transparent 45%);
        }
        .cert-emblem-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 12px;
        }
        .cert-logo-sm {
          width: 28px;
          height: 28px;
        }
        .cert-official-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          color: var(--color-gold-dark);
          background: rgba(196, 151, 70, 0.16);
          padding: 4px 10px;
          border-radius: var(--radius-full);
        }
        .cert-title {
          font-family: var(--font-heading);
          font-size: 1.65rem;
          margin: 0 0 6px;
          color: var(--color-text-main);
        }
        .cert-subtitle {
          font-size: 0.83rem;
          color: var(--color-text-secondary);
          line-height: 1.5;
          margin: 0 0 18px;
        }
        .cert-body-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 18px;
          align-items: center;
          padding: 16px 0;
          border-top: 1px dashed var(--color-border);
          border-bottom: 1px dashed var(--color-border);
        }
        @media (min-width: 560px) {
          .cert-body-grid {
            grid-template-columns: 1.5fr 1fr;
          }
        }
        .cert-meta-col {
          display: flex;
          flex-direction: column;
          gap: 10px;
          font-size: 0.85rem;
        }
        .cert-field {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .cert-field-label {
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: var(--color-text-muted);
        }
        .cert-id-code {
          font-family: monospace;
          font-size: 1rem;
          color: var(--color-primary);
        }
        .cert-val-line {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          flex-wrap: wrap;
        }
        .cert-qr-col {
          text-align: center;
        }
        .cert-qr-box {
          display: inline-block;
          padding: 10px;
          background: #FFFFFF;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
        }
        .cert-qr-svg {
          width: 112px;
          height: 112px;
          display: block;
        }
        .cert-qr-caption {
          display: block;
          font-size: 0.72rem;
          color: var(--color-text-muted);
          margin-top: 6px;
        }
        .cert-actions-row {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 16px;
          flex-wrap: wrap;
        }
      `}</style>
    </div>
  );
};

export default AuthenticityCertificateModal;
