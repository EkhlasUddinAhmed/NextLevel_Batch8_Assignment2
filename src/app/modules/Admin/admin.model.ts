import { Schema, model } from 'mongoose';

import { TAdminModel, TAdmin } from './admin.interface';

const AdminSchema = new Schema<TAdmin, TAdminModel>(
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

    contactNo: { type: String, required: [true, 'ContactNo is Required...!!'] },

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

// filter out deleted documents
AdminSchema.pre('find', function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

AdminSchema.pre('findOne', function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

//checking if user is already exist!
AdminSchema.statics.isAdminExists = async function (email: string) {
  const existingAdmin = await AdminModel.findOne({email});
  return existingAdmin;
};

export const AdminModel = model<TAdmin, TAdminModel>('Admin', AdminSchema);
