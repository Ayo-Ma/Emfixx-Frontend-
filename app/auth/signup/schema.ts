import { z } from "zod";

export const signupSchema = z.object({
  /* ---------------- Organization ---------------- */
  orgName: z.string().min(1, "Organization name is required"),
  orgEmail: z.string().email("Invalid organization email"),

  street: z.string().min(1, "Street address is required"),
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State is required"),
  lga: z.string().min(1, "LGA is required"),

  /* ---------------- Admin ---------------- */
  adminFullName: z
    .string()
    .min(3, "Full name is required")
    .refine((val) => val.trim().split(" ").length >= 2, {
      message: "Please enter first and last name",
    }),

  adminEmail: z.string().email("Invalid admin email"),
  adminPhone: z.string().min(8, "Organization phone is required"),

  /* ---------------- Terms ---------------- */
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: "You must accept the terms",
  }),
});

export type SignupForm = z.infer<typeof signupSchema>;