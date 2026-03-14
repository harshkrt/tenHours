import * as z from "zod";

export type ProductFormValues = {
  name: string;
  description: string;
  category: string;
  brand: string;
  retailPrice: number;
  wholesalePrice: number;
  countInStock: number;
  images: { value: string }[];
};

export const productSchema = z.object({
  name: z.string().min(3, { message: "Product name is required." }),
  description: z
    .string()
    .min(10, { message: "Description must be at least 10 characters." }),
  category: z.string().min(1, { message: "Category is required." }),
  brand: z.string().min(1, { message: "Brand is required." }),

  // Keep the coerce methods, they are correct for transforming form strings to numbers.
  retailPrice: z.coerce.number({ message: "Price must be a number" }).min(0),
  wholesalePrice: z.coerce.number({ message: "Price must be a number" }).min(0),
  countInStock: z.coerce
    .number({ message: "Stock must be a number" })
    .int()
    .min(0),

  images: z
    .array(z.object({ value: z.string().url() }))
    .min(1, { message: "At least one image is required." })
    .or(
      z
        .array(z.string().url())
        .min(1, { message: "At least one image is required." })
    ),
});

export const addressSchema = z.object({
  addressLine1: z.string().min(5, "Full address is required."),
  addressLine2: z.string().optional(),
  landmark: z.string().optional(),
  city: z.string().min(2, "City is required."),
  state: z.string().min(2, "State is required."),
  postalCode: z.string().length(6, "Must be a 6-digit postal code."),
  country: z.string().min(2, "Country is required."),
  phone: z
    .string()
    .min(10, "A valid 10-digit phone number is required.")
    .max(13),
});

export const profileSchema = z.object({
  name: z.string().min(3, { message: "Name must be at least 3 characters." }),
});

export type AddressFormValues = z.infer<typeof addressSchema>;
export type ProductSchema = z.infer<typeof productSchema>;
export type ProfileFormValues = z.infer<typeof profileSchema>;
