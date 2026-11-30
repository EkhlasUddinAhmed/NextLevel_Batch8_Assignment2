import status from 'http-status';
import catchAsync from '../../app/utils/catchAsync';
import sendResponse from '../../app/utils/sendResponse';
import { EventService } from './event.service';

const createANewEvent = catchAsync(async (req, res, next) => {
  console.log('FRom Controller>>>>>>>>>>>>>User is:', req.user);
  const result = await EventService.createANewEventIntoDB(
    req.body,
    req.user.id,
  );

  sendResponse(res, {
    statusCode: status.CREATED,
    success: true,
    message: 'Event created successfully',
    data: result,
  });
});

const getAllEvents = catchAsync(async (req, res, next) => {
  const result = await EventService.getAllEventsFromDB();

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Events retrieved successfully',
    data: result,
  });
});

const getAEvent = catchAsync(async (req, res, next) => {
  const id = req.params.id as string;
  const result = await EventService.getAEventFromDB(id);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Event retrieved successfully',
    data: result,
  });
});

const updateAEvent = catchAsync(async (req, res, next) => {
  console.log('From updateController function: logged user is:', req.user);
  const id = req.params.id as string;
  const loggedUserId = req.user.id;

  const result = await EventService.updateAnEventIntoDB(
    id,
    req.body,
    loggedUserId,
  );

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Event updated successfully',
    data: result,
  });
});

const deleteAEvent = catchAsync(async (req, res, next) => {
  const id = req.params.id as string;
  const loggedUserId = req.user.id;

  const result = await EventService.deleteEventFromDB(id, loggedUserId);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Event deleted successfully',
    data: result,
  });
});

export const EventController = {
  createANewEvent,
  getAllEvents,
  getAEvent,
  updateAEvent,
  deleteAEvent,
};

/*

From updateController function: logged user is: {
  id: 1,
  name: 'Ala Uddin Ahmed',
  email: 'als@gmail.com',
  role: 'organizer',
  iat: 1795980803,
  exp: 1796585603
}
*/
