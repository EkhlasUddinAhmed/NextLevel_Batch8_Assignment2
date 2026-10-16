import mongoose, { Schema } from 'mongoose';

import { TStudent, TStudentModel } from './student.interface';
import config from '../../config';

// Main Student Schema
const StudentSchema = new mongoose.Schema<TStudent, TStudentModel>(
  {
    user: {
      type: Schema.Types.ObjectId,
      required: true,
      unique: true,
      ref: 'User',
    },
    name: { type: String, required: [true, 'Name field is required'] },

    email: {
      type: String,
      required: [true, 'Email is Required...!!'],
      unique: true,
    },
    profileImage: { type: String, default: '' },

    phone: { type: String, required: [true, 'Phone No is Required...!!'] },

    presentAddress: {
      type: String,
      default: '',
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    toJSON: {
      virtuals: true,
    },
    timestamps: true,
  },
);

StudentSchema.statics.isStudentExistsCheckByEmail = async (email: string) => {
  const existingStudent = await StudentModel.findOne({ email });
  return existingStudent;
};

StudentSchema.statics.isStudentExistsCheckById = async (_id: string) => {
  const existingStudent = await StudentModel.findById(_id);
  return existingStudent;
};

StudentSchema.pre('find', async function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

// Filter isDeleted Students true when getting a Student.....!!!!
// pre('findOne') middleware-এ next()-এর সঙ্গে async ব্যবহার না করাই ভালো
//এখানে findOne middleware-এর ক্ষেত্রে query-টি this.setQuery() দিয়ে modify করাই বেশি পরিষ্কার:



// StudentSchema.pre('findOne', async function (next) {
//   this.findOne({ isDeleted: { $ne: true } });
//   next();
// });

StudentSchema.pre('findOne', function () {
  this.setQuery({
    ...this.getQuery(),
    isDeleted: { $ne: true },
  });
});

// Export the Student model
export const StudentModel =
  (mongoose.models.Student as TStudentModel) ??
  mongoose.model<TStudent, TStudentModel>('Student', StudentSchema);
