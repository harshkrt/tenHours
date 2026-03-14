import { OAuth2Client } from 'google-auth-library';
import otpGenerator from 'otp-generator';
import crypto from 'crypto';
import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import {sendOTPEmail} from '../utils/email.util';
import User from '../models/user.model';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const generateToken = (id: string) => {
    return jwt.sign({ id }, process.env.JWT_SECRET as string, {
        expiresIn: '30d',
    });
}

export const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    const userExists = await User.findOne({ email});

    if (userExists && userExists.isVerified) {
        res.status(400);
        throw new Error('User already exists');
    }

    const otp = otpGenerator.generate(6, {upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false});
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

 let user;
  if (userExists) {
      user = userExists;
      user.name = name;
      user.password = password;
      user.otp = otp;
      user.otpExpires = otpExpires;
      user.otpAttempts = 0;
  } else {
      user = new User({ name, email, password, otp, otpExpires, otpAttempts: 0 });
  }

  await user.save();
  await sendOTPEmail(email, name, otp);
  
  res.status(200).json({ message: 'OTP sent to your email. Please verify.', email });
});

export const verifyOtp = asyncHandler(async (req, res) => {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) { res.status(404); throw new Error('User not found.'); }
    if (
        user.otp !== otp ||
        !user.otpExpires ||
        user.otpExpires < new Date()
    ) {
        res.status(400); throw new Error('Invalid or expired OTP.');
    }
    
    user.isVerified = true;
    user.otp = null;
    user.otpExpires = null;
    user.otpAttempts = 0;
    await user.save();
    
    res.status(200).json({
        _id: user.id, name: user.name, email: user.email,
        role: user.role, token: generateToken(user.id),
    });
});

export const resendOtp = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) { res.status(404); throw new Error('User not found.'); }
    if (user.isVerified) { res.status(400); throw new Error('User is already verified.'); }
    if (user.otpAttempts >= 3) {
        res.status(429);
        throw new Error('You have reached the maximum number of OTP attempts. Please try again later.');
    }
    
    const otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    user.otpAttempts += 1;
    
    await user.save();
    await sendOTPEmail(email, user.name, otp);
    
    res.status(200).json({ message: 'A new OTP has been sent to your email.' });
});


export const loginUser = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const user = await User.findOne({email}).select('+password');

    if (user && !user.isActive) {
        res.status(403);
        throw new Error('Your account has been deactivated. Please contact support.');
    }
    
    if (user && (await bcrypt.compare(password, user.password as string))) {
        res.json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user.id),
        });
    } else {
        res.status(401);
        throw new Error('Invalid email or password');
    }
});

// OAuth2 client for Google Sign-In
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleSignIn = asyncHandler(async (req: Request, res: Response) => {
    const { credential } = req.body;

    if (!credential) {
        res.status(400);
        throw new Error('Google Credentials is required');
    }

    //verify token with google server
    const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email) {
        res.status(400);
        throw new Error('Invalid Google credentials.');
    }

    const { name, email, picture } = payload;
    const user = await User.findOne({ email });

    if (user) {
        res.json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user.id),
        });
    } else {
        const randomPassword = crypto.randomBytes(16).toString('hex');

        const newUser = await User.create({
            name: name || email.split('@')[0],
            email,
            password: randomPassword,
        });

        res.status(201).json({
            _id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            token: generateToken(newUser.id),
        });
    }
});