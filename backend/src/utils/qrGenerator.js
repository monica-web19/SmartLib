import QRCode from 'qrcode';

const COPY_ID_REGEX = /^BK\d{3,}-C\d{2,}$/i;

export const formatBookCode = (sequenceNumber) =>
  `BK${String(sequenceNumber).padStart(3, '0')}`;

export const formatCopyId = (bookCode, copyIndex) =>
  `${bookCode.toUpperCase()}-C${String(copyIndex).padStart(2, '0')}`;

export const buildQrPayload = (copyId) => `SMARTLIB:COPY:${copyId.toUpperCase()}`;

export const parseQrPayload = (raw) => {
  if (!raw || typeof raw !== 'string') {
    return { valid: false, copyId: '', reason: 'Empty QR code input.' };
  }

  const trimmed = raw.trim();

  // Reject arbitrary URLs or non-SmartLib QR payloads
  if (/^https?:\/\//i.test(trimmed)) {
    return {
      valid: false,
      copyId: '',
      reason: 'Scanned QR is a web URL, not a SmartLib physical book label.',
    };
  }

  let extracted = trimmed;
  if (trimmed.toUpperCase().startsWith('SMARTLIB:COPY:')) {
    extracted = trimmed.slice('SMARTLIB:COPY:'.length).trim();
  } else if (trimmed.includes(':')) {
    return {
      valid: false,
      copyId: '',
      reason: 'Unrecognized QR prefix. Expected a SmartLib book copy label.',
    };
  }

  const normalized = extracted.toUpperCase();
  if (!COPY_ID_REGEX.test(normalized) && !/^[A-Z0-9-]{4,32}$/.test(normalized)) {
    return {
      valid: false,
      copyId: '',
      reason: 'Invalid Copy ID format. Expected format like BK001-C01.',
    };
  }

  return { valid: true, copyId: normalized, reason: '' };
};

export const generateQrDataUrl = async (payload) => {
  return QRCode.toDataURL(payload, {
    width: 320,
    margin: 2,
    color: {
      dark: '#062c21',
      light: '#ffffff',
    },
  });
};
