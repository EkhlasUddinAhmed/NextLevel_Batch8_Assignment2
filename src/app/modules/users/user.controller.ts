
import { UserService } from './user.service';
import sendResponse from '../../utils/sendResponse';
import status from 'http-status';
import catchAsync from '../../utils/catchAsync';

const createANewStudent = catchAsync(async (req, res, next) => {
  const { student, password } = req.body;

  const file = req.file;
  const result = await UserService.createANewStudentIntoDB(
    student,
    password,
    file,
  );

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'A New Student is created successfully...!!',
    data: result,
  });
});

const createANewFaculty = catchAsync(async (req, res, next) => {
  const { faculty, password } = req.body;
  const file = req.file;
  const result = await UserService.createANewFacultyIntoDB(password, faculty,file);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'A New Faculty is created successfully...!!',
    data: result,
  });
});

const createANewAdmin = catchAsync(async (req, res, next) => {
  const { admin, password } = req.body;
  const file=req.file
  const result = await UserService.createANewAdminIntoDB(password, admin,file);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'A New Admin is created successfully...!!',
    data: result,
  });
});

const getMe = catchAsync(async (req, res, next) => {
  const result = await UserService.getMeFromDB(req.user);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Your data  is retrieved successfully...!!',
    data: result,
  });
});

export const UserController = {
  createANewStudent,
  createANewFaculty,
  createANewAdmin,
  getMe,
};
