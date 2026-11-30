import express from 'express';

import authRoute from '../../modules/auth/auth.route';
import eventRoute from '../../modules/event/event.route';
import bookingRoute from '../../modules/booking/booking.route';

const applicationRoute = express.Router();

const allRoutes = [
  {
    path: '/auth',
    route: authRoute,
  },
  {
    path: '/events',
    route: eventRoute,
  },
  {
    path: '/bookings',
    route: bookingRoute,
  },
];

allRoutes.forEach((route) => applicationRoute.use(route?.path, route.route));

export default applicationRoute;
