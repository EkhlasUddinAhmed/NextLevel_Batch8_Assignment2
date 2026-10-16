import express, { Application } from 'express';

import cors from 'cors';

import globalErrorHandler from './app/middlewares/globalErrorHandler';
import notFound from './app/middlewares/notFound';
import applicationRoute from './app/applicationRoute';
import cookieParser from 'cookie-parser';
import config from './app/config';

const app: Application = express();

app.use(express.json());
app.use(cookieParser());

//  app.use(cors({ origin: [`${config.REACT_UI_LINK}`], credentials: true }));
app.use(
  cors({
    origin: [`${config.REACT_UI_LINK}`],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

app.use('/api/v1', applicationRoute);

app.use(notFound);
app.use(globalErrorHandler);
export default app;
