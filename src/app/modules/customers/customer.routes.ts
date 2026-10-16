import express from 'express';
import { CustomerController } from './customer.controller';

const customerRouter = express.Router();
customerRouter.get('/', CustomerController.getAllCustomers);

export default customerRouter;
