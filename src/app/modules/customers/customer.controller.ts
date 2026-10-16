import status from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { CustomerService } from './customer.service';

const getAllCustomers = catchAsync(async (req, res, next) => {
  const allCustomers = await CustomerService.getAllCustomersFromDB();

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'All Customers are retrieved Successfully...!!!',
    data: allCustomers,
  });
});

export const CustomerController = {
  getAllCustomers,
};
