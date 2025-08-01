import express from 'express';
import studentRouter from '../modules/students/student.router';
import userRouter from '../modules/users/user.router';

import authRouter from '../modules/Auth/Auth.router';
import adminRouter from '../modules/Admin/admin.route';

const applicationRoute = express.Router();

const allRoutes = [
  {
    path: '/students',
    route: studentRouter,
  },
  {
    path: '/users',
    route: userRouter,
  },

  {
    path: '/admins',
    route: adminRouter,
  },

  {
    path: '/auth',
    route: authRouter,
  },
];

allRoutes.forEach((route) => applicationRoute.use(route?.path, route.route));

export default applicationRoute;
