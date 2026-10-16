import status from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { AnythingWithImageToCloudinaryService } from './AnythingWithImage.service';

const createAnythingWithImage = catchAsync(async (req, res, next) => {
  const size = Number(req.query.size);
  const width = Number(req.query.width);
  const height = Number(req.query.height);

  const result =
    await AnythingWithImageToCloudinaryService.createAnythingWithImageToCloudinary(
      req.body,
      req.file,
      { size, width, height },
    );

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Anything With Image to Cloudinary  is created successfully...!!',
    data: result,
  });
});

export const AnythingWithImageToCloudinaryController = {
  createAnythingWithImage,
};
