import { NextFunction, Request, RequestHandler, Response } from 'express';
import { StudentServices } from './student.service';
import sendResponse from '../../utils/sendResponse';
import status from 'http-status';
import catchAsync from '../../utils/catchAsync';

const getAStudentBYID = catchAsync(async (req, res, next) => {
  
  const { _id } = req.params;

  const result = await StudentServices.getASingleStudentFromDBBYObjectId(_id);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'A Student is retrieved successfully...!!',
    data: result,
  });
});

const getAllStudents = catchAsync(async (req, res, next) => {
 
  const allStudents = await StudentServices.getAllStudentsFromDB();

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'All Students are retrieved Successfully...!!!',
    data: allStudents,
  });
});

const deleteAStudent = catchAsync(async (req, res, next) => {
  const { _id } = req.params;
  const deletedStudent = await StudentServices.deleteAStudentFromDB(_id);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Student is deleted successfully...!!!',
    data: deletedStudent,
  });
});

// const updateAStudent = catchAsync(async (req, res, next) => {
//   const { _id } = req.params;
//   const { student } = req.body;
//   const result = await StudentServices.updateAStudentINDB(_id, student);

//   sendResponse(res, {
//     statusCode: status.OK,
//     success: true,
//     message: 'Student is updated successfully...!!!',
//     data: result,
//   });
// });

export const StudentControllers = {
  getAStudentBYID,
  getAllStudents,
  deleteAStudent,
};
