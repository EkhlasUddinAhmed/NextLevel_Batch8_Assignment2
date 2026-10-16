import bcrypt from 'bcryptjs';
import mongoose, { Schema } from 'mongoose';
import config from '../../config';
import { TUser, TUserModel } from './user.interface';
const UserSchema = new Schema<TUser, TUserModel>(
  {
    password: { type: String, select: 0 }, // select:0 means , password will not come with users others property when users are received
    needsPasswordChange: { type: Boolean, default: true },
    passwordChangedAt: {
      type: Date,
    },
    role: {
      type: String,
      enum: ['superAdmin', 'admin', 'student'],
    },

    name: {
      type: String,

      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    status: {
      type: String,
      enum: ['is-Active', 'blocked'],
      default: 'is-Active',
    },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

UserSchema.statics.isUserExistsCheckByEmail = async function (email: string) {
  return await UserModel.findOne({ email }).select('+password');
};

UserSchema.statics.isPasswordGivenCorrect = async function (
  plainPassword: string,
  hashedPassword: string,
) {
  // if (!plainPassword || !hashedPassword) return false;
  return await bcrypt.compare(plainPassword as string, hashedPassword);
};

UserSchema.pre('save', async function (next) {
  const hashedPassword = await bcrypt.hash(
    this?.password as string,
    Number(config.BCRYPT_SALT_ROUND),
  );
  this.password = hashedPassword;
  next();
});

UserSchema.post('save', function (doc, next) {
  doc.password = '';
  next();
});

export const UserModel =
  (mongoose.models.User as TUserModel) ??
  mongoose.model<TUser, TUserModel>('User', UserSchema);
