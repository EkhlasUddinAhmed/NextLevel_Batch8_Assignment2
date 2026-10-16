import config from '../../config';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { AuthService } from './Auth.service';
import status from 'http-status';
const logInUser = catchAsync(async (req, res, next) => {
  const result = await AuthService.loginUserFromDB(req.body);

  const { refreshToken } = result;

  res.cookie('refreshToken', refreshToken, {
    secure: config.NODE_ENV === 'production',
    httpOnly: true, // httpOnly:true means this cookie can't be modified by javaScript
    sameSite: 'none', //When Front-End And Back-End in seperate Domain..sameSite: "none",
    maxAge: 1000 * 60 * 60 * 24 * 365, // How log refresh Token will active in the Cookie
  });
  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'User is Logged in successfully...!!!!',
    data: result,
  });
});

const changePassword = catchAsync(async (req, res, next) => {
  const result = await AuthService.changePasswordInToDB(req.user, req.body);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Password is changed successfully...!!!!',
    data: result,
  });
});

const createNewAccessTokenBYCookieRefreshToken = catchAsync(
  async (req, res, next) => {
    const { refreshToken } = req.cookies;

    const result =
      await AuthService.createAccessTokenByRefreshToken(refreshToken);

    res.cookie('refreshToken', result.refreshToken, {
      secure: config.NODE_ENV === 'production',
      httpOnly: true,
      sameSite: 'none', //When Front-End And Back-End in seperate Domain..sameSite: "none",
      maxAge: 1000 * 60 * 60 * 24 * 365, // How log refresh Token will active in the Cookie
    });
    sendResponse(res, {
      statusCode: status.OK,
      success: true,
      message: 'New Access Token is created successfully...!!!!',
      data: result,
    });
  },
);

const createNewAccessTokenBYBodyRefreshToken = catchAsync(
  async (req, res, next) => {
    const { refreshToken } = req.body;

    const result =
      await AuthService.createAccessTokenByRefreshToken(refreshToken);

    // res.cookie('refreshToken', result.refreshToken, {
    //   secure: config.NODE_ENV === 'production',
    //   httpOnly: true,
    //   sameSite: 'none', //When Front-End And Back-End in seperate Domain..sameSite: "none",
    //   maxAge: 1000 * 60 * 60 * 24 * 365, // How log refresh Token will active in the Cookie
    // });
    sendResponse(res, {
      statusCode: status.OK,
      success: true,
      message: 'New Access Token is created successfully...!!!!',
      data: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      },
    });
  },
);

const forgetPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;
  const result = await AuthService.forgetPasswordFromDB(email);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Reset Password Link is successfully sent to your Email...!!!!',
    data: result,
  });
});

const resetNewPassword = catchAsync(async (req, res, next) => {
  const token = req.headers.authorization as string;
  const { email, newPassword } = req.body;
  const result = await AuthService.resetNewPasswordInDB(
    token,
    email,
    newPassword,
  );

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: 'Reset new password is  successful ...!!!!',
    data: result,
  });
});

export const AuthController = {
  logInUser,
  changePassword,
  createNewAccessTokenBYCookieRefreshToken,
  createNewAccessTokenBYBodyRefreshToken,
  forgetPassword,
  resetNewPassword,
};
