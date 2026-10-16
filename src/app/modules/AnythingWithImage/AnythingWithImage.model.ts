// models/anythingWithImage.model.ts
import mongoose, { Schema, Model } from 'mongoose';
import { TAnythingWithImageToCloudinary } from './AnythingWithImage.interface';

const anythingWithImageSchema =
  new mongoose.Schema<TAnythingWithImageToCloudinary>(
    {
      name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [3, 'Name must be at least 3 characters'],
        maxlength: [50, 'Name cannot exceed 50 characters'],
      },
      image: {
        type: String,
        required: [true, 'Image URL is required'],
        default: '',
      },
      description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
      },
      category: {
        type: String,
        enum: ['surgical', 'non-surgical', 'diagnostic'],
        required: [true, 'Category is required'],
      },
      status: {
        type: String,
        enum: ['active', 'inactive'],
        required: [true, 'Status is required'],
        default: 'active',
      },
      cloudinaryPublicId: {
        type: String,
        default: '',
      },
    },
    {
      timestamps: true,
    },
  );

export const anythingWithImageModel = mongoose.model(
  'AnythingWithImage',
  anythingWithImageSchema,
);
