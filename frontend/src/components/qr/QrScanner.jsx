import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, Keyboard, Sparkles } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

const DEFAULT_DEMO_CODES = [
  { code: 'BK001-C02', tag: 'Available' },
  { code: 'BK001-C01', tag: 'Issued' },
  { code: 'BK001-C03', tag: 'Lost' },
  { code: 'BK004-C02', tag: 'Damaged' },
];

export function QrScanner({
  onScan,
  label = 'Scan Book Copy QR Code',
  sampleCodes = DEFAULT_DEMO_CODES,
}) {
  const scannerId = useId().replace(/:/g, '');
  const html5QrRef = useRef(null);

  const [scanning, setScanning] = useState(false);
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [permissionDenied, setPermissionDenied] = useState(false);

  const stopScanner = async () => {
    if (html5QrRef.current) {
      try {
        if (html5QrRef.current.isScanning) {
          await html5QrRef.current.stop();
        }
        await html5QrRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }
      html5QrRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    let mounted = true;
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (!mounted || !devices?.length) return;
        setCameras(devices);
        setSelectedCameraId(devices[0].id);
      })
      .catch(() => {
        // Ignore silent enumeration errors until user explicitly clicks Start Scanner
      });

    return () => {
      mounted = false;
      stopScanner();
    };
  }, []);

  const startScanner = async () => {
    setCameraError('');
    setPermissionDenied(false);
    try {
      const devices = cameras.length ? cameras : await Html5Qrcode.getCameras();
      if (devices?.length && cameras.length === 0) {
        setCameras(devices);
        setSelectedCameraId(devices[0].id);
      }

      const cameraConfig = selectedCameraId
        ? selectedCameraId
        : { facingMode: 'environment' };

      const scanner = new Html5Qrcode(scannerId);
      html5QrRef.current = scanner;
      setScanning(true);

      await scanner.start(
        cameraConfig,
        { fps: 10, qrbox: { width: 230, height: 230 } },
        async (decodedText) => {
          await stopScanner();
          onScan(decodedText);
        },
        () => {}
      );
    } catch (err) {
      setScanning(false);
      const msg = err?.message || '';
      if (
        msg.toLowerCase().includes('permission') ||
        msg.toLowerCase().includes('denied') ||
        msg.toLowerCase().includes('notallowederror')
      ) {
        setPermissionDenied(true);
      }
      setCameraError(
        msg ||
          'Camera unavailable or permission denied. Use manual Copy ID entry or Demo Mode below.'
      );
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    onScan(manualCode.trim());
    setManualCode('');
  };

  const normalizedSamples = sampleCodes.map((item) =>
    typeof item === 'string' ? { code: item, tag: '' } : item
  );

  return (
    <div className="theme-card rounded-2xl p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {label}
          </h3>
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Point camera at physical book QR label or enter Copy ID manually (e.g. BK001-C01)
          </p>
        </div>
        {!scanning ? (
          <button
            type="button"
            onClick={startScanner}
            className="bg-theme-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold shadow-xs transition"
          >
            <Camera className="h-4 w-4" />
            Start Scanner
          </button>
        ) : (
          <button
            type="button"
            onClick={stopScanner}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-xs transition"
            style={{ backgroundColor: 'var(--color-danger)' }}
          >
            <CameraOff className="h-4 w-4" />
            Stop Scanner
          </button>
        )}
      </div>

      {cameras.length > 1 && !scanning && (
        <div className="mt-3">
          <label
            className="block text-xs font-medium"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Select Camera Device
          </label>
          <select
            value={selectedCameraId}
            onChange={(e) => setSelectedCameraId(e.target.value)}
            className="mt-1 w-full rounded-xl border px-3 py-2 text-xs"
          >
            {cameras.map((cam, idx) => (
              <option key={cam.id} value={cam.id}>
                {cam.label || `Camera ${idx + 1}`}
              </option>
            ))}
          </select>
        </div>
      )}

      <div
        id={scannerId}
        className={`mt-4 overflow-hidden rounded-xl border ${
          scanning ? 'min-h-[260px]' : 'hidden'
        }`}
        style={{
          backgroundColor: 'var(--color-sidebar)',
          borderColor: 'var(--color-border)',
        }}
      />

      {!scanning && (
        <div
          className="mt-4 flex flex-col items-center justify-center rounded-xl px-4 py-7 text-center"
          style={{
            backgroundColor: 'var(--color-surface-secondary)',
            border: '1px dashed var(--color-border)',
          }}
        >
          <div
            className="rounded-full p-3"
            style={{
              backgroundColor: 'var(--color-accent)',
              color: 'var(--color-accent-text)',
            }}
          >
            <Camera className="h-5 w-5" />
          </div>
          <p
            className="mt-2.5 text-sm font-medium"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {permissionDenied ? 'Camera permission blocked' : 'Scanner ready'}
          </p>
          <p className="mt-1 max-w-xs text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Click &ldquo;Start Scanner&rdquo; to activate your webcam, or use manual Copy ID entry
            below.
          </p>
        </div>
      )}

      {cameraError && (
        <p
          className="mt-3 rounded-xl px-3.5 py-2.5 text-xs"
          style={{
            backgroundColor: 'var(--color-warning-bg)',
            color: 'var(--color-warning-text)',
            border: '1px solid var(--color-border)',
          }}
        >
          {cameraError}
        </p>
      )}

      <form onSubmit={handleManualSubmit} className="mt-4 flex gap-2">
        <div className="relative flex-1">
          <Keyboard
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--color-text-secondary)' }}
          />
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Manual Copy ID (e.g. BK001-C01)..."
            className="w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm uppercase focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="bg-theme-sidebar rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:opacity-90"
        >
          Lookup
        </button>
      </form>

      {normalizedSamples.length > 0 && (
        <div
          className="mt-4 rounded-xl p-3"
          style={{
            backgroundColor: 'var(--color-surface-secondary)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold">
            <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--color-primary)' }} />
            <span>Demo Mode — Seeded Copy IDs (no camera required)</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {normalizedSamples.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onScan(item.code)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold transition hover:opacity-85"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  color: 'var(--color-text-primary)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <span>{item.code}</span>
                {item.tag && (
                  <span
                    className="font-sans text-[10px] font-medium"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    ({item.tag})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
