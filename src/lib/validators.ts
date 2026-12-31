import { z } from "zod";
import { BLOOD_GROUPS } from "./constants";
import { isValidGeo } from "./geo";

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email"));

const bloodGroupField = z.enum(BLOOD_GROUPS, {
  message: "Select a blood group",
});

const districtField = z.string().trim().min(1, "Select a district");
const upazilaField = z.string().trim().min(1, "Select an upazila");

function refineGeo(
  data: { district?: string; upazila?: string; recipientDistrict?: string; recipientUpazila?: string },
  ctx: z.RefinementCtx,
) {
  const district = data.district ?? data.recipientDistrict;
  const upazila = data.upazila ?? data.recipientUpazila;
  if (district && upazila && !isValidGeo(district, upazila)) {
    ctx.addIssue({
      code: "custom",
      path: [data.recipientUpazila !== undefined ? "recipientUpazila" : "upazila"],
      message: "Upazila does not belong to the selected district",
    });
  }
}

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name is too long"),
    email: emailField,
    avatar: z.string().min(1, "Avatar is required"),
    bloodGroup: bloodGroupField,
    district: districtField,
    upazila: upazilaField,
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password is too long"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }
    refineGeo(data, ctx);
  });

export const profileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name is too long"),
    bloodGroup: bloodGroupField,
    district: districtField,
    upazila: upazilaField,
  })
  .superRefine(refineGeo);

export const requestFormSchema = z
  .object({
    recipientName: z
      .string()
      .trim()
      .min(2, "Recipient name must be at least 2 characters")
      .max(80, "Recipient name is too long"),
    recipientDistrict: districtField,
    recipientUpazila: upazilaField,
    hospitalName: z
      .string()
      .trim()
      .min(2, "Hospital name must be at least 2 characters")
      .max(120, "Hospital name is too long"),
    fullAddress: z
      .string()
      .trim()
      .min(2, "Address must be at least 2 characters")
      .max(200, "Address is too long"),
    bloodGroup: bloodGroupField,
    donationDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a donation date"),
    donationTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Select a donation time"),
    requestMessage: z
      .string()
      .trim()
      .min(5, "Message must be at least 5 characters")
      .max(1000, "Message is too long"),
  })
  .superRefine(refineGeo);

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name is too long"),
  email: emailField,
  message: z
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters")
    .max(1000, "Message is too long"),
});

export const FUNDING_MIN_AMOUNT = 50;
export const FUNDING_MAX_AMOUNT = 500000;

export const fundingSchema = z.object({
  amount: z
    .number({ message: "Enter an amount" })
    .min(FUNDING_MIN_AMOUNT, `Minimum amount is ৳${FUNDING_MIN_AMOUNT}`)
    .max(FUNDING_MAX_AMOUNT, `Maximum amount is ৳${FUNDING_MAX_AMOUNT.toLocaleString("en-US")}`),
});

export const donorSearchSchema = z
  .object({
    bloodGroup: z.string(),
    district: z.string(),
    upazila: z.string(),
  })
  .superRefine((data, ctx) => {
    if (!data.bloodGroup && !data.district && !data.upazila) {
      ctx.addIssue({
        code: "custom",
        path: ["bloodGroup"],
        message: "Choose a blood group, district or upazila to search",
      });
    }
    if (data.district && data.upazila && !isValidGeo(data.district, data.upazila)) {
      ctx.addIssue({
        code: "custom",
        path: ["upazila"],
        message: "Upazila does not belong to the selected district",
      });
    }
    if (data.upazila && !data.district) {
      ctx.addIssue({
        code: "custom",
        path: ["district"],
        message: "Select a district first",
      });
    }
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type RequestFormValues = z.infer<typeof requestFormSchema>;
export type ContactValues = z.infer<typeof contactSchema>;
export type FundingValues = z.infer<typeof fundingSchema>;
export type DonorSearchValues = z.infer<typeof donorSearchSchema>;
