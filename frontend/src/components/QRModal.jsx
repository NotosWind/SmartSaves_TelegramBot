import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { X } from 'lucide-react';

export default function QRModal({ text, onClose }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !text) return;
    QRCode.toCanvas(canvasRef.current, text, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 260,
    });
  }, [text]);

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl p-5 flex flex-col items-center gap-3 max-w-xs w-full"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between w-full">
          <span className="text-sm font-semibold text-gray-700">QR-код</span>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <canvas ref={canvasRef} className="rounded-lg" />

        <p className="text-xs text-gray-400 text-center break-all line-clamp-3 w-full">
          {text}
        </p>
      </div>
    </div>
  );
}
