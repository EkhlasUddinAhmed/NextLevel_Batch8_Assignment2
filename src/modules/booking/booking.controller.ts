import status from 'http-status';
import catchAsync from '../../app/utils/catchAsync';
import sendResponse from '../../app/utils/sendResponse';
import { BookingService } from './booking.service';

const createANewBooking = catchAsync(async (req, res, next) => {
  const loggedUserId = req?.user?.id as number;
  const result = await BookingService.createANewBookingIntoDB(
    req.body,
    loggedUserId,
  );

  sendResponse(res, {
    statusCode: status.CREATED,
    success: true,
    message: 'Tickets booked successfully',
    data: result,
  });
});

const getMyAllBookings = catchAsync(async (req, res, next) => {
  const loggedUserId = req?.user?.id as number;
  const result = await BookingService.getMyAllBookings(loggedUserId);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Bookings retrieved successfully',
    data: result,
  });
});

const cancelMyBooking = catchAsync(async (req, res, next) => {
  const bookedId = req.params.id as string;
  const loggedUserId = req?.user?.id as number;
  const result = await BookingService.cancelMyBooking(bookedId, loggedUserId);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Booking cancelled successfully',
    data: result,
  });
});

export const BookingController = {
  createANewBooking,
  getMyAllBookings,
  cancelMyBooking,
};
