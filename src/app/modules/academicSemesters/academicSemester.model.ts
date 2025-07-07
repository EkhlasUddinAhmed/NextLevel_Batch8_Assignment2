import mongoose, { Schema } from 'mongoose';
import { TAcademicSemester } from './academicSemester.interface';
import status from 'http-status';
import {
  AcademicSemesterCode,
  AcademicSemesterName,
  Months,
} from './academicSemester.constant';
import AppError from '../../Errors/AppError';

const AcademicSemesterSchema = new Schema<TAcademicSemester>(
  {
    name: {
      type: String,
      enum: AcademicSemesterName,
      required: [true, 'Semester Name is Required'],
    },
    code: {
      type: String,
      enum: AcademicSemesterCode,
      required: [true, 'Semester Code is Required'],
    },
    year: { type: String, required: [true, 'Year is Required'] },
    startMonth: {
      type: String,
      enum: Months,
      required: [true, 'Start Month is Required'],
    },
    endMonth: {
      type: String,
      enum: Months,
      required: [true, 'End Month is Required'],
    },
  },
  { timestamps: true },
);

AcademicSemesterSchema.pre('save', async function (next) {
  const isSemesterAlreadyExists = await AcademicSemesterModel.findOne({
    name: this.name,
    code: this.code,
    year: this.year,
  });
  if (isSemesterAlreadyExists) {
    throw new AppError(
      status.CONFLICT,
      `Semester  ${this.name} in ${this.year} is already existing...!!!`,
    );
  }

  next();
});

export const AcademicSemesterModel = mongoose.model<TAcademicSemester>(
  'AcademicSemester',
  AcademicSemesterSchema,
);
