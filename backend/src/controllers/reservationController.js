import {
  cancelMyReservation,
  createReservation,
  getStudentReservations,
  listAllReservations,
  updateReservationStatus,
} from '../services/reservationService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const reserveBook = asyncHandler(async (req, res) => {
  const reservation = await createReservation(req.body.bookId, req.user._id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Reservation placed successfully.',
    data: { reservation },
  });
});

export const getMyReservations = asyncHandler(async (req, res) => {
  const reservations = await getStudentReservations(req.user._id);
  return sendSuccess(res, {
    data: { reservations },
  });
});

export const cancelReservation = asyncHandler(async (req, res) => {
  const reservation = await cancelMyReservation(req.params.id, req.user._id);
  return sendSuccess(res, {
    message: 'Reservation cancelled.',
    data: { reservation },
  });
});

export const getAllReservations = asyncHandler(async (_req, res) => {
  const reservations = await listAllReservations();
  return sendSuccess(res, {
    data: { reservations },
  });
});

export const changeReservationStatus = asyncHandler(async (req, res) => {
  const reservation = await updateReservationStatus(req.params.id, req.body.status);
  return sendSuccess(res, {
    message: `Reservation marked as ${req.body.status}.`,
    data: { reservation },
  });
});
