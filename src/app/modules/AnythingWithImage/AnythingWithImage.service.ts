import mongoose, { AnyArray } from 'mongoose';
import sharp from 'sharp';
import {
  TAnythingWithImageToCloudinary,
  TImageSize,
} from './AnythingWithImage.interface';
import AppError from '../../Errors/AppError';
import status from 'http-status';
import cloudinary, {
  deleteImageFileFromUploadsFolder,
  sendImageToCloudinary,
} from '../../utils/sendImageToCloudinary';
import { anythingWithImageModel } from './AnythingWithImage.model';

const createAnythingWithImageToCloudinary = async (
  payload: TAnythingWithImageToCloudinary,
  file: any,
  sizeImage: TImageSize,
) => {
  console.log('payload is:', payload);
  console.log('Image is:', file);
  console.log('ImageSize is:', sizeImage);
  // return payload

  // Checking File Size
  if (file?.size > sizeImage?.size * 1024 * 1024) {
    throw new Error(`Image size is more then ${sizeImage?.size}MB`);
  }

  // { width: 1500, height: 1311 }
  const metadata = await sharp(file.path).metadata();
  const { width, height } = metadata;

  console.log('Image dimension is:', { width, height });

  if (width > sizeImage?.width || height > sizeImage?.height) {
    throw new Error(
      `Given Image size is:${width}px x ${height}px}. Required size is:${sizeImage?.width}px x ${sizeImage?.height}px`,
    );
  }

  const imageName = `${Date.now()}-${payload?.name}`;

  let cloudinaryResult=null;

  //  Starting Transaction and Role Back..........
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    // Cloudinary তে ইমেজ আপলোড
     cloudinaryResult = await sendImageToCloudinary(file.path, imageName);

    console.log('Cloudinary response is:>>>>>>>>', cloudinaryResult);
    
    // ডাটাবেসে সেভ
    const newData = {
      ...payload,
      image: cloudinaryResult?.secure_url,
      cloudinaryPublicId: cloudinaryResult?.public_id,
    };

    const result = await anythingWithImageModel.create([newData],{ session });
    console.log("Data Save is:",result[0])

    // ট্রানজেকশন কমিট
    await session.commitTransaction();
    await session.endSession();

    deleteImageFileFromUploadsFolder(file?.path);
    // সাকসেস রেসপন্স
    return result[0];
  } catch (error) {}

  // ট্রানজেকশন রোলব্যাক
  if (session) {
    await session.abortTransaction();
    await session.endSession();
  }
  deleteImageFileFromUploadsFolder(file?.path);

  // Cloudinary ইমেজ ডিলিট
    if (cloudinaryResult?.public_id) {
      await cloudinary.uploader.destroy(cloudinaryResult?.public_id);
    }

  throw new Error('Failed to Create Anthing....!!');
};

export const AnythingWithImageToCloudinaryService = {
  createAnythingWithImageToCloudinary,
};

// payload is: {
//   name: 'Ekhlas Uddin Ahmed',
//   description: '32423423',
//   category: 'surgical',
//   status: 'active'
// }
// Image is: {
//   fieldname: 'file',
//   originalname: 'tt2.png',
//   encoding: '7bit',
//   mimetype: 'image/png',
//   destination: 'E:\\EXPRESS_SERVER_BASE_SET_UP/uploads',
//   filename: 'file-1777809407136-176227806',
//   path: 'E:\\EXPRESS_SERVER_BASE_SET_UP\\uploads\\file-1777809407136-176227806',
//   size: 114271
// }
