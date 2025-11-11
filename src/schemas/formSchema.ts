import { z } from "zod";

const guardianSchema = z.object({
  name: z.string().min(1, "Guardian name is required"),
  address: z.string().min(1, "Guardian address is required"),
  phone: z.string().min(10, "Guardian phone must be at least 10 digits"),
});

export const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Please confirm your password"),
  phone: z.string().min(10, "Phone must be at least 10 digits"),
  countryCode: z.string(),
  accountType: z.string().min(1, "Select account type"),
  is18OrOlder: z.enum(["yes", "no"], {
    required_error: "Please specify if you are 18 or older",
  }),
  guardianDetails: guardianSchema.optional(),
})
.refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})
.refine(
  (data) => {
    if (data.is18OrOlder === "no") {
      return (
        data.guardianDetails?.name &&
        data.guardianDetails?.address &&
        data.guardianDetails?.phone
      );
    }
    return true;
  },
  {
    message: "Guardian details are required for minors",
    path: ["guardianDetails"],
  }
);
