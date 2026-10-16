import { Customer } from './customer.model';

const getAllCustomersFromDB = async () => {
  const result = await Customer.find();
  return result;
};

export const CustomerService = {
  getAllCustomersFromDB,
};
