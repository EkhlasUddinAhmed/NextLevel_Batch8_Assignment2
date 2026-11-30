import express from 'express';
import { EventController } from './event.controller';
import validateRequest from '../../app/utils/validateRequest';
import { EventValidation } from './event.validation';
import { auth } from '../auth/auth.authorization';
import { USER_ROLE } from '../auth/auth.constant';

const eventRoute = express.Router();

eventRoute.post(
  '/',
  auth(USER_ROLE.organizer),
  validateRequest(EventValidation.createEventValidation),

  EventController.createANewEvent,
);

eventRoute.get(
  '/',

  EventController.getAllEvents,
);

eventRoute.get(
  '/:id',

  EventController.getAEvent,
);

eventRoute.patch(
  '/:id',
  auth(USER_ROLE.organizer),
  validateRequest(EventValidation.updateEventValidation),
  EventController.updateAEvent,
);

eventRoute.delete(
  '/:id',
  auth(USER_ROLE.organizer),
  EventController.deleteAEvent,
);

export default eventRoute;
