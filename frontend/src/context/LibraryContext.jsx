import QRCode from 'qrcode';
import { createContext, useCallback, useEffect, useState } from 'react';
import {
  INITIAL_BOOKS,
  INITIAL_COPIES,
  INITIAL_RESERVATIONS,
  INITIAL_SETTINGS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
} from '../data/mockData.js';
import { calculateFine } from '../utils/formatters.js';

export const LibraryContext = createContext(null);

const STORAGE_KEY = 'smartlib_demo_state_v2';

const loadInitialState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Fallback to initial mock data
  }
  return {
    users: INITIAL_USERS,
    books: INITIAL_BOOKS,
    copies: INITIAL_COPIES,
    transactions: INITIAL_TRANSACTIONS,
    reservations: INITIAL_RESERVATIONS,
    settings: INITIAL_SETTINGS,
  };
};

export const generateQrImage = async (copyCode) => {
  return QRCode.toDataURL(`SMARTLIB:COPY:${copyCode}`, {
    width: 280,
    margin: 2,
    color: { dark: '#062c21', light: '#ffffff' },
  });
};

export const parseQrInput = (raw) => {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    throw new Error('Invalid QR code: scanned a web URL instead of a SmartLib book label.');
  }
  if (trimmed.toUpperCase().startsWith('SMARTLIB:COPY:')) {
    return trimmed.slice('SMARTLIB:COPY:'.length).trim().toUpperCase();
  }
  if (trimmed.includes(':')) {
    throw new Error('Invalid SmartLib QR format. Expected SMARTLIB:COPY:<CopyID>.');
  }
  return trimmed.toUpperCase();
};

export function LibraryProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Generate QR images for copies that don't have one yet
  useEffect(() => {
    const missingQr = state.copies.filter((c) => !c.qrImageUrl);
    if (missingQr.length === 0) return;

    let cancelled = false;
    Promise.all(
      missingQr.map(async (copy) => ({
        _id: copy._id,
        qrImageUrl: await generateQrImage(copy.copyCode),
      }))
    ).then((results) => {
      if (cancelled) return;
      const qrMap = new Map(results.map((r) => [r._id, r.qrImageUrl]));
      setState((prev) => ({
        ...prev,
        copies: prev.copies.map((c) =>
          qrMap.has(c._id) ? { ...c, qrImageUrl: qrMap.get(c._id) } : c
        ),
      }));
    });
    return () => {
      cancelled = true;
    };
  }, [state.copies]);

  const addBook = useCallback(async (bookPayload, initialCopiesCount = 1) => {
    const bookId = `book-${Date.now()}`;
    const bookCode =
      bookPayload.bookCode ||
      `BK${String(state.books.length + 1).padStart(3, '0')}`;

    const newBook = {
      _id: bookId,
      bookCode,
      borrowCount: 0,
      coverColor: 'from-emerald-800 to-teal-950',
      ...bookPayload,
    };

    const newCopies = [];
    for (let i = 1; i <= Number(initialCopiesCount); i += 1) {
      const copyCode = `${bookCode}-C${String(i).padStart(2, '0')}`;
      const qrImageUrl = await generateQrImage(copyCode);
      newCopies.push({
        _id: `copy-${Date.now()}-${i}`,
        bookId,
        copyCode,
        qrImageUrl,
        status: 'available',
        shelfLocation: bookPayload.shelfLocation || 'Main Stack',
        condition: 'good',
      });
    }

    setState((prev) => ({
      ...prev,
      books: [newBook, ...prev.books],
      copies: [...newCopies, ...prev.copies],
    }));

    return { book: newBook, copies: newCopies };
  }, [state.books.length]);

  const updateBook = useCallback((bookId, updates) => {
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) => (b._id === bookId ? { ...b, ...updates } : b)),
    }));
  }, []);

  const deleteBook = useCallback((bookId) => {
    setState((prev) => {
      const hasIssued = prev.copies.some(
        (c) => c.bookId === bookId && c.status === 'issued'
      );
      if (hasIssued) {
        throw new Error('Cannot delete a book that currently has issued copies.');
      }
      return {
        ...prev,
        books: prev.books.filter((b) => b._id !== bookId),
        copies: prev.copies.filter((c) => c.bookId !== bookId),
        reservations: prev.reservations.filter((r) => r.bookId !== bookId),
      };
    });
  }, []);

  const addCopiesToBook = useCallback(async (bookId, count = 1, shelfLocation) => {
    const book = state.books.find((b) => b._id === bookId);
    if (!book) throw new Error('Book not found.');

    const existingCopies = state.copies.filter((c) => c.bookId === bookId);
    const existingSet = new Set(existingCopies.map((c) => c.copyCode.toUpperCase()));
    const bookCode = book.bookCode || `BK${String(state.books.indexOf(book) + 1).padStart(3, '0')}`;

    let idx = existingCopies.length + 1;
    const created = [];
    for (let i = 1; i <= Number(count); i += 1) {
      while (existingSet.has(`${bookCode}-C${String(idx).padStart(2, '0')}`)) {
        idx += 1;
      }
      const copyCode = `${bookCode}-C${String(idx).padStart(2, '0')}`;
      existingSet.add(copyCode);
      idx += 1;
      const qrImageUrl = await generateQrImage(copyCode);
      created.push({
        _id: `copy-${Date.now()}-${i}`,
        bookId,
        copyCode,
        qrImageUrl,
        status: 'available',
        shelfLocation: shelfLocation || book.shelfLocation || 'Main Stack',
        condition: 'good',
      });
    }

    setState((prev) => ({
      ...prev,
      copies: [...prev.copies, ...created],
    }));

    return created;
  }, [state.books, state.copies]);

  const lookupCopyByCode = useCallback(
    (rawCode) => {
      const copyCode = parseQrInput(rawCode);
      const copy = state.copies.find((c) => c.copyCode.toUpperCase() === copyCode);
      if (!copy) return null;
      const book = state.books.find((b) => b._id === copy.bookId);
      const activeTx = state.transactions.find(
        (tx) => tx.copyId === copy._id && tx.status !== 'returned'
      );
      const student = activeTx
        ? state.users.find((u) => u._id === activeTx.studentId)
        : null;
      return { copy, book, activeTx, student };
    },
    [state.copies, state.books, state.transactions, state.users]
  );

  const issueBookCopy = useCallback(
    ({ copyCode, studentIdCode, librarianId = 'lib-1', notes = '' }) => {
      const normalizedCopy = parseQrInput(copyCode);
      const normalizedStudent = String(studentIdCode).trim().toUpperCase();

      const copy = state.copies.find((c) => c.copyCode.toUpperCase() === normalizedCopy);
      if (!copy) throw new Error(`Copy "${normalizedCopy}" not found.`);
      if (copy.status !== 'available') {
        throw new Error(`Copy ${copy.copyCode} is currently ${copy.status}.`);
      }

      const student = state.users.find(
        (u) => u.role === 'student' && u.studentId?.toUpperCase() === normalizedStudent
      );
      if (!student) throw new Error(`Student ID "${normalizedStudent}" not found.`);
      if (!student.isVerified) {
        throw new Error(`Student ${student.name} is pending verification.`);
      }

      const activeLoans = state.transactions.filter(
        (tx) => tx.studentId === student._id && tx.status !== 'returned'
      ).length;
      if (activeLoans >= state.settings.maxBooksPerStudent) {
        throw new Error(
          `Student has reached the maximum limit of ${state.settings.maxBooksPerStudent} books.`
        );
      }

      const issueDate = new Date();
      const dueDate = new Date(
        issueDate.getTime() + state.settings.defaultLoanDays * 24 * 60 * 60 * 1000
      );

      const newTx = {
        _id: `tx-${Date.now()}`,
        bookId: copy.bookId,
        copyId: copy._id,
        copyCode: copy.copyCode,
        studentId: student._id,
        issuedBy: librarianId,
        issueDate: issueDate.toISOString(),
        dueDate: dueDate.toISOString(),
        returnDate: null,
        status: 'issued',
        fineAmount: 0,
        finePaid: false,
        notes,
      };

      setState((prev) => ({
        ...prev,
        copies: prev.copies.map((c) =>
          c._id === copy._id ? { ...c, status: 'issued' } : c
        ),
        books: prev.books.map((b) =>
          b._id === copy.bookId ? { ...b, borrowCount: (b.borrowCount || 0) + 1 } : b
        ),
        transactions: [newTx, ...prev.transactions],
      }));

      return newTx;
    },
    [state.copies, state.users, state.transactions, state.settings]
  );

  const returnBookCopy = useCallback(
    ({ copyCode, librarianId = 'lib-1', finePaid = true, notes = '' }) => {
      const normalizedCopy = parseQrInput(copyCode);
      const copy = state.copies.find((c) => c.copyCode.toUpperCase() === normalizedCopy);
      if (!copy) throw new Error(`Copy "${normalizedCopy}" not found.`);
      if (copy.status !== 'issued') {
        throw new Error(`Copy ${copy.copyCode} is not currently issued.`);
      }

      const activeTx = state.transactions.find(
        (tx) => tx.copyId === copy._id && tx.status !== 'returned'
      );
      if (!activeTx) {
        throw new Error(`No active transaction found for ${copy.copyCode}.`);
      }

      const returnDate = new Date();
      const { overdueDays, fineAmount } = calculateFine(
        activeTx.dueDate,
        returnDate,
        state.settings
      );

      setState((prev) => ({
        ...prev,
        copies: prev.copies.map((c) =>
          c._id === copy._id ? { ...c, status: 'available' } : c
        ),
        transactions: prev.transactions.map((tx) =>
          tx._id === activeTx._id
            ? {
                ...tx,
                returnDate: returnDate.toISOString(),
                returnedTo: librarianId,
                status: 'returned',
                fineAmount,
                finePaid: fineAmount === 0 ? true : finePaid,
                notes: notes || tx.notes,
              }
            : tx
        ),
      }));

      return { overdueDays, fineAmount };
    },
    [state.copies, state.transactions, state.settings]
  );

  const toggleStudentVerification = useCallback((studentObjectId) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u._id === studentObjectId
          ? {
              ...u,
              isVerified: !u.isVerified,
              status: !u.isVerified ? 'active' : 'pending',
            }
          : u
      ),
    }));
  }, []);

  const addUserAccount = useCallback((userObj) => {
    setState((prev) => ({
      ...prev,
      users: [userObj, ...prev.users],
    }));
  }, []);

  const updateUserProfile = useCallback((userId, updates) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u._id === userId ? { ...u, ...updates } : u)),
    }));
  }, []);

  const createReservation = useCallback(
    (bookId, studentId) => {
      const exists = state.reservations.some(
        (r) => r.bookId === bookId && r.studentId === studentId && r.status === 'active'
      );
      if (exists) {
        throw new Error('You already have an active reservation for this title.');
      }
      const newRes = {
        _id: `res-${Date.now()}`,
        bookId,
        studentId,
        createdAt: new Date().toISOString(),
        status: 'active',
      };
      setState((prev) => ({
        ...prev,
        reservations: [newRes, ...prev.reservations],
      }));
      return newRes;
    },
    [state.reservations]
  );

  const updateReservationStatus = useCallback((reservationId, status) => {
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r._id === reservationId ? { ...r, status } : r
      ),
    }));
  }, []);

  const updateSettings = useCallback((newSettings) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...newSettings },
    }));
  }, []);

  const settleFine = useCallback((transactionId) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx._id === transactionId ? { ...tx, finePaid: true } : tx
      ),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      users: INITIAL_USERS,
      books: INITIAL_BOOKS,
      copies: INITIAL_COPIES,
      transactions: INITIAL_TRANSACTIONS,
      reservations: INITIAL_RESERVATIONS,
      settings: INITIAL_SETTINGS,
    });
  }, []);

  return (
    <LibraryContext.Provider
      value={{
        ...state,
        addBook,
        updateBook,
        deleteBook,
        addCopiesToBook,
        lookupCopyByCode,
        issueBookCopy,
        returnBookCopy,
        toggleStudentVerification,
        addUserAccount,
        updateUserProfile,
        createReservation,
        updateReservationStatus,
        updateSettings,
        settleFine,
        resetDemoData,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}
