import { Schema, model, Model, Types } from 'mongoose';
import {
  TCustomerName,
  TCustomerAddress,
  TCustomerSkill,
  TCustomerEducation,
  TCustomer,
} from './customers.interface';

// ============================================
// 🔹 Sub-Schemas
// ============================================

const CustomerNameSchema = new Schema<TCustomerName>({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
});

const CustomerAddressSchema = new Schema<TCustomerAddress>({
  street: { type: String, trim: true },
  city: { type: String, trim: true },
  state: { type: String, trim: true },
  postalCode: { type: String, trim: true },
  country: { type: String, trim: true },
});

const CustomerSkillSchema = new Schema<TCustomerSkill>({
  name: { type: String, required: true, trim: true },
  level: { type: String, trim: true },
  isLearning: { type: Boolean, default: false },
});

const CustomerEducationSchema = new Schema<TCustomerEducation>({
  degree: { type: String, trim: true },
  major: { type: String, trim: true },
  institute: { type: String, trim: true },
  year: { type: Number },
});

// ============================================
// 🔹 Main Customer Schema
// ============================================

const CustomerSchema = new Schema<TCustomer>(
  {
    name: {
      type: CustomerNameSchema,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    gender: {
      type: String,
      trim: true,
    },
    age: {
      type: Number,
      min: 0,
    },
    birthday: {
      type: String,
      trim: true,
    },
    address: {
      type: CustomerAddressSchema,
      default: {},
    },
    company: {
      type: String,
      default: null,
      trim: true,
    },
    favoutiteColor: {
      type: String,
      trim: true,
    },
    friends: {
      type: [String],
      default: [],
    },
    occupation: {
      type: String,
      trim: true,
    },
    skills: {
      type: [CustomerSkillSchema],
      default: [],
    },
    education: {
      type: [CustomerEducationSchema],
      default: [],
    },
    languages: {
      type: [String],
      default: [],
    },
    interests: {
      type: [String],
      default: [],
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    salary: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

// ============================================
// 🔹 Export Model
// ============================================

export const Customer= model<TCustomer>(
  'Customer',
  CustomerSchema,
);

