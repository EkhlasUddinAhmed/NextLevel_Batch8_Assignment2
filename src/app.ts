import express, { type Application,type Request, type Response} from 'express';

import cors from 'cors';

import notFound from './app/middlewares/notFound';

import cookieParser from 'cookie-parser';
import config from './app/config';
import applicationRoute from './app/applicationRoute';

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
app.use('/', (req:Request, res: Response) => {
  res.status(200).json({
    message: 'WellCome to NEXT_LEVEL_Assignment 2',
  });
});
app.use('/api/v1', applicationRoute);

app.use('/', (req:Request, res: Response) => {
  res.status(200).json({
    message: 'WellCome to NEXT_LEVEL_Assignment 2',
  });
});

app.use(notFound);

app.use(globalErrorHandler);

export default app;
