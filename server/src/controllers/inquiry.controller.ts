import asyncHandler from "express-async-handler";
import Inquiry from "../models/inquiry.model";
import User from "../models/user.model";

//Create a new wholesale inquiry
export const createInquiry = asyncHandler(async (req, res) => {
  const { name, email, gstin, phone, message, productName, productId } =
    req.body;

  if (!gstin) {
    res.status(400);
    throw new Error("GSTIN is required for wholesale inquiries.");
  }

  const existingInquiry = await Inquiry.findOne({
    user: req.user!._id,
    status: "pending", // Check for existing 'pending' inquiries
  });

  if (existingInquiry) {
    res.status(400); // Bad Request
    throw new Error("You already have a pending wholesale application.");
  }
  const inquiry = await Inquiry.create({
    user: req.user!._id,
    name,
    email,
    gstin,
    phone,
    message,
    productName,
    productId,
  });

  res.status(201).json(inquiry);
});

//Get all inquiries (for admin)
export const getAllInquiries = asyncHandler(async (req, res) => {
  const inquiries = await Inquiry.find({}).populate("user", "name email");
  res.json(inquiries);
});

//Update inquiry status (for admin) and user role
export const updateInquiryStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const inquiry = await Inquiry.findById(req.params.id).populate("user");
  if (!inquiry) {
    res.status(404);
    throw new Error("Inquiry not found");
  }

  inquiry.status = status;
  const updatedInquiry = await inquiry.save();

  if (status === "approved") {
    if (!inquiry.user || !(inquiry.user instanceof User)) {
      res.status(500);
      throw new Error("Associated user not found for this inquiry");
    }

    await User.findByIdAndUpdate(inquiry.user._id, { role: "wholesaler" });
  }

  res.json(updatedInquiry);
});

export const getMyInquiry = asyncHandler(async (req, res) => {
    const inquiry = await Inquiry.findOne({ user: req.user!._id }).sort({ createdAt: -1 });
    if (inquiry) {
        res.json(inquiry);
    } else {
        res.json(null);
    }
});