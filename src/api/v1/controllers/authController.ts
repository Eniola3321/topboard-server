import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import User, { IUser } from '../../v1/models/usersModel';
import { Types } from 'mongoose';
import config from '../../../config/config';
import sendEmail from '../utils/email';
import crypto from 'crypto';
import {
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  InternalServerError,
} from '../utils/errors';

// TOKEN CREATION //
const signToken = (id: string | Types.ObjectId): string => {
  const secret = config.jwt.secret;

  if (!secret) {
    throw new Error('JWT_SECRET is not defined in config');
  }

  return jwt.sign({ id: id.toString() }, secret, {
    expiresIn: config.jwt.expiresIn,
  } as jwt.SignOptions);
};
const createSendToken = (user: IUser, statusCode: number, res: Response) => {
  const token = signToken(user._id);
  const cookieOptions = {
    expires: new Date(
      Date.now() + config.jwt.cookieExpiresIn * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: true,
  };
  if (config.NODE_ENV === 'development') cookieOptions.secure = false;
  res.cookie('jwt', token, cookieOptions);
  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user,
    },
  });
};
export const signUp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const newUser = await User.create(req.body);
    createSendToken(newUser, 201, res);
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'ValidationError') {
      return next(new BadRequestError(err.message));
    }
    return next(new BadRequestError('Failed to create user'));
  }
};
// LOGIN CONTROLLER
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    // 1) Check if email and password exist
    if (!email || !password) {
      return next(
        new BadRequestError('Please provide email and password', 404)
      );
    }

    // 2) Find user + explicitly select password
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return next(new UnauthorizedError('Incorrect email or password'));
    }

    // 3) Validate password
    const isMatch = await user.comparePassword(password, user.password);
    if (!isMatch) {
      return next(new UnauthorizedError('Incorrect email or password'));
    }

    // 4) Send token
    createSendToken(user, 200, res);
  } catch (err) {
    res.status(400).json({ status: 'fail', message: err });
  }
};

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    let token;
    const authorizationHeader = req.headers.authorization;
    if (authorizationHeader && authorizationHeader.startsWith('Bearer')) {
      token = authorizationHeader.split(' ')[1];
    }
    if (!token) {
      return next(
        new UnauthorizedError(
          'you are not logged in! please log in to get access.',
          401
        )
      );
    }
    const secret = config.jwt.secret;
    if (!secret) {
      throw new Error('JWT_SECRET is not defined in config');
    }
    const decoded = jwt.verify(token, secret) as jwt.JwtPayload;
    // Use the decoded token for authentication logic
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return next(
        new UnauthorizedError(
          'The user belonging to this token does not exist.',
          401
        )
      );
    }

    // Attach the user to the request object
    (req as { user?: IUser }).user = currentUser;
    next();
  } catch {
    return next(new UnauthorizedError('Invalid token', 401));
  }
};

export const restrictTo = (...roles: string[]) => {
  return (
    req: Request & { user?: IUser },
    res: Response,
    next: NextFunction
  ) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          'you do not have permission to perform this action',
          403
        )
      );
    }
    next();
  };
};

export const forgetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let user;
  try {
    user = await User.findOne({ email: req.body.email });
    if (!user) {
      return next(new BadRequestError('There is no user with the email', 404));
    }
    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });
    const resetURL = `${req.protocol}://${req.get('host')}/api/users/resetPassword/${resetToken}`;
    const message = `Forget your password? Submit a PATCH request with your new password and passwordConfirm to ${resetURL}.
    \n  if you didn't forget your password, please ignore this email`;
    await sendEmail({
      email: user.email,
      subject: 'your password reset token (valid for 10min)',
      message,
    });
    res.status(200).json({ status: 'success', message: 'token sent to email' });
  } catch (error) {
    console.error('Error in forgetPassword:', error);
    if (user) {
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false }).catch((saveError) => {
        console.error('Error saving user after email failure:', saveError);
      });
    }
    return next(
      new InternalServerError(
        'There was an error sending the email. try again later!',
        500
      )
    );
  }
};
export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const hashedToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });
    if (!user) {
      return next(new BadRequestError('Token is invalid or has expired', 404));
    }
    user.password = req.body.password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    createSendToken(user, 200, res);
  } catch (err) {
    res.status(400).json({ status: 'fail', message: err });
  }
};
