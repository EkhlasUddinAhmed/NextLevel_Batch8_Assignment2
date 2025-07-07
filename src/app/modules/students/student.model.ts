import mongoose, { Schema } from 'mongoose';

import {
  TGuardian,
  TLocalGuardian,
  TName,
  TStudent,
  TStudentModel,
} from './student.interface';
import config from '../../config';

// Schema for Name
const NameSchema = new mongoose.Schema<TName>({
  firstName: { type: String, required: [true, 'First Name is Required'] },
  middleName: { type: String, default: null }, // Optional field
  lastName: { type: String, required: [true, 'Last Name is Required'] },
});

// Schema for Guardian
const GuardianSchema = new mongoose.Schema<TGuardian>({
  fatherName: {
    type: String,
    required: [true, 'Father Name is Required...!!'],
  },
  fatherOccupation: {
    type: String,
    required: [true, 'Father Occupation is Required...!!'],
  },
  fatherContactNo: {
    type: String,
    required: [true, 'Father Contact No is Required...!!'],
  },
  motherName: {
    type: String,
    required: [true, 'Mother Name is Required...!!'],
  },
  motherOccupation: {
    type: String,
    required: [true, 'Mother Occupation is Required...!!'],
  },
  motherContactNo: {
    type: String,
    required: [true, 'Mother Occupation is Required...!!'],
  },
});

// Schema for Local Guardian
const LocalGuardianSchema = new mongoose.Schema<TLocalGuardian>({
  guardianName: {
    type: String,
    required: [true, 'Local Guardian Name is Required...!!'],
  },
  guardianOccupation: { type: String, default: null },
  guardianContactNo: {
    type: String,
    required: [true, 'Local Guardian Contact no is Required...!!'],
  },
});

// Main Student Schema
const StudentSchema = new mongoose.Schema<TStudent, TStudentModel>(
  {
    id: String,
    user: {
      type: Schema.Types.ObjectId,
      required: true,
      unique: true,
      ref: 'User',
    },
    name: { type: NameSchema, required: [true, 'Name field is required'] },
    gender: {
      type: String,
      enum: ['male', 'female', 'others'],
      required: [true, 'Gender is Required'],
    },
    email: {
      type: String,
      required: [true, 'Email is Required...!!'],
      unique: true,
    },
    profileImage: { type: String, default: '' },
    dob: { type: String, required: [true, 'Date of Birth is Required...!!'] },
    contactNo: { type: String, required: [true, 'ContactNo is Required...!!'] },
    emergencyContactNo: {
      type: String,
      required: [true, 'Emergency ContactNo  is Required...!!'],
    },
    BloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      default: null,
    },
    presentAddress: {
      type: String,
      required: [true, 'Present Address is Required...!!'],
    },
    permanentAddress: {
      type: String,
      required: [true, 'Permanent Address is Required...!!'],
    },
    guardian: {
      type: GuardianSchema,
      required: [true, 'Guardian is Required...!!'],
    },
    localGuardian: {
      type: LocalGuardianSchema,
      required: [true, 'Local Guardian is Required...!!'],
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
    admissionSemester: {
      type: Schema.Types.ObjectId,
      required: [true, 'Admission Semester is Required...!!'],
      ref: 'AcademicSemester',
    },
    academicDepartment: {
      type: Schema.Types.ObjectId,
      required: [true, 'Academic Department is Required...!!'],
      ref: 'AcademicDepartment',
    },
  },
  {
    toJSON: {
      virtuals: true,
    },
    timestamps: true,
  },
);

// StudentSchema.methods.isStudentExists = async (email: string) => {
//   const studentExists = await StudentModel.findOne({ email });

//   return studentExists;
// };

StudentSchema.statics.isStudentExists = async (_id: string) => {
  const existingStudent = await StudentModel.findById(_id);
  return existingStudent;
};

StudentSchema.pre('find', async function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

// Filter isDeleted Students true when getting a Student.....!!!!

StudentSchema.pre('findOne', async function (next) {
  this.findOne({ isDeleted: { $ne: true } });
  next();
});

// Filter isDeleted Students true when getting a Student by aggregation.....!!!!

StudentSchema.pre('aggregate', async function (next) {
  [{ $match: { id: '12346' } }];
  this.pipeline().unshift({ $match: { isDeleted: { $ne: true } } });

  next();
});

// Implementing Virtuals...

StudentSchema.virtual('fullname').get(function (value, virtual, doc) {
  return (
    this?.name?.firstName +
    ' ' +
    this?.name?.middleName +
    ' ' +
    this?.name?.lastName
  );
});

// Export the Student model
export const StudentModel = mongoose.model<TStudent, TStudentModel>(
  'Student',
  StudentSchema,
);
