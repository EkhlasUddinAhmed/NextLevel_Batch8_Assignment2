import express from 'express';
import { BookingController } from './booking.controller';
import validateRequest from '../../app/utils/validateRequest';
import { BookingValidation } from './booking.validation';
import { auth } from '../auth/auth.authorization';
import { USER_ROLE } from '../auth/auth.constant';

const bookingRoute = express.Router();

bookingRoute.post(
  '/',
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  validateRequest(BookingValidation.createTicketBookingValidation),
  BookingController.createANewBooking,
);

bookingRoute.get(
  '/',
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  BookingController.getMyAllBookings,
);

bookingRoute.patch(
  '/:id/cancel',
  auth(USER_ROLE.attendee, USER_ROLE.organizer),

  BookingController.cancelMyBooking,
);

export default bookingRoute;
