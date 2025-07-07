import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { AcademicSemesterService } from './academicSemester.service';
import status from 'http-status';
const createANewAcademicSemester = catchAsync(async (req, res, next) => {
  const result = await AcademicSemesterService.createAcademicSemesterIntoDB(
    req.body,
  );

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'A New Academic Semester is created successfully...!!',
    data: result,
  });
});

const getASemester = catchAsync(async (req, res, next) => {
  const { _id } = req.params;
  const result =
    await AcademicSemesterService.getSingleAcademicSemestersFromDB(_id);
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'An Academic Semesters is retrieved  successfully...!!',
    data: result,
  });
});
const getAllSemesters = catchAsync(async (req, res, next) => {
  const result = await AcademicSemesterService.getAllAcademicSemestersFromDB();
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'All Academic Semesters are retrieved  successfully...!!',
    data: result,
  });
});

const updateASemester = catchAsync(async (req, res, next) => {
  const { _id } = req.params;

  const result = await AcademicSemesterService.updateAcademicSemesterInDB(
    _id,
    req.body,
  );
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'All Academic Semesters are retrieved  successfully...!!',
    data: result,
  });
});

export const AcademicSemesterController = {
  createANewAcademicSemester,
  getASemester,
  getAllSemesters,
  updateASemester,
};
