import { Book } from '../models/Book.js';
import { BookCopy } from '../models/BookCopy.js';
import { LibrarySettings } from '../models/LibrarySettings.js';
import { Reservation } from '../models/Reservation.js';
import { ApiError } from '../utils/ApiError.js';

export const createReservation = async (bookId, studentId) => {
  const settings = await LibrarySettings.getSettings();
  if (!settings.reservationEnabled) {
    throw new ApiError(403, 'Book reservations are currently disabled by library settings.');
  }

  const book = await Book.findById(bookId);
  if (!book) {
    throw new ApiError(404, 'Book not found.');
  }

  const availableCopies = await BookCopy.countDocuments({
    bookId,
    status: 'AVAILABLE',
  });
  if (availableCopies > 0) {
    throw new ApiError(
      400,
      'Copies of this book are currently available on the shelf. Please borrow directly at the desk.'
    );
  }

  const existing = await Reservation.findOne({
    bookId,
    studentId,
    status: 'ACTIVE',
  });
  if (existing) {
    throw new ApiError(409, 'You already have an active reservation for this book title.');
  }

  const reservation = await Reservation.create({
    bookId,
    studentId,
    status: 'ACTIVE',
    reservationDate: new Date(),
    expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
  });

  return Reservation.findById(reservation._id)
    .populate('bookId', 'title author ISBN shelfLocation')
    .populate('studentId', 'fullName studentId email');
};

export const getStudentReservations = async (studentId) => {
  return Reservation.find({ studentId })
    .populate('bookId', 'title author ISBN shelfLocation')
    .sort({ createdAt: -1 })
    .lean();
};

export const cancelMyReservation = async (reservationId, studentId) => {
  const reservation = await Reservation.findOne({
    _id: reservationId,
    studentId,
  });
  if (!reservation) {
    throw new ApiError(404, 'Reservation not found.');
  }
  if (reservation.status !== 'ACTIVE') {
    throw new ApiError(400, `Cannot cancel a reservation that is already ${reservation.status}.`);
  }
  reservation.status = 'CANCELLED';
  await reservation.save();
  return reservation;
};

export const listAllReservations = async () => {
  return Reservation.find()
    .populate('bookId', 'title author ISBN')
    .populate('studentId', 'fullName studentId email department')
    .sort({ createdAt: -1 })
    .lean();
};

export const updateReservationStatus = async (reservationId, status) => {
  const reservation = await Reservation.findById(reservationId);
  if (!reservation) {
    throw new ApiError(404, 'Reservation not found.');
  }
  reservation.status = status;
  await reservation.save();
  return reservation;
};
