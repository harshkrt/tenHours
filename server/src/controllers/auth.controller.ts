import { OAuth2Client } from 'google-auth-library';
import crypto from 'crypto';
import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { sendPasswordResetEmail } from '../utils/email.util';
import User from '../models/user.model';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const generateToken = (id: string) => {
    return jwt.sign({ id }, process.env.JWT_SECRET as string, {
        expiresIn: '30d',
    });
}

export const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    if (!email || !EMAIL_REGEX.test(email)) {
        res.status(400);
        throw new Error('Please provide a valid email address.');
    }
    if (!password || password.length < 8) {
        res.status(400);
        throw new Error('Password must be at least 8 characters long.');
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
        res.status(400);
        throw new Error('User already exists');
    }

    const user = await User.create({ name, email, password });

    res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user.id),
    });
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

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;
    const user = await User.findOne({ email });

    // Always respond with the same message so we don't leak which emails are registered.
    if (user) {
        const resetToken = crypto.randomBytes(32).toString('hex');
        const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
        await user.save();

        const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
        await sendPasswordResetEmail(user.email, user.name, resetUrl);
    }

    res.status(200).json({ message: 'If an account with that email exists, a password reset link has been sent.' });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 8) {
        res.status(400);
        throw new Error('Password must be at least 8 characters long.');
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
        res.status(400);
        throw new Error('This password reset link is invalid or has expired.');
    }

    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.status(200).json({ message: 'Your password has been reset successfully. Please log in.' });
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