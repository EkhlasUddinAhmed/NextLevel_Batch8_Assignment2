import express, { type Application } from 'express';

import cors from 'cors';
import fs from 'fs';
import notFound from './app/middlewares/notFound';

import cookieParser from 'cookie-parser';
import config from './app/config';
import applicationRoute from './app/applicationRoute';
import { logger } from './app/middlewares/logger';
import globalErrorHandler from './app/middlewares/globalErrorHandler';

const app: Application = express();

app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: [`${config.FRONT_UI_LINK}`],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

app.use(logger);
app.use('/api/v1', applicationRoute);

app.use(notFound);

app.use(globalErrorHandler);

export default app;
