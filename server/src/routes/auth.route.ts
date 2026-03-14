import express from 'express';
import { registerUser, loginUser, googleSignIn, verifyOtp, resendOtp } from '../controllers/auth.controller';

const router = express.Router();

router.post('/register', registerUser);
router.post('/verify-otp', verifyOtp);
router.post('/resend-otp', resendOtp);
router.post('/login', loginUser);
router.post('/google', googleSignIn);

export default router;