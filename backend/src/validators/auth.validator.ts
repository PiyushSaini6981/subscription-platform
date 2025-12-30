import { z } from "zod";

export const signupSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be less than 100 characters"),
    age: z
      .number()
      .int("Age must be an integer")
      .min(1, "Age must be at least 1")
      .max(150, "Age must be at most 150"),
    email: z
      .string()
      .trim()
      .email("Please provide a valid email")
      .toLowerCase(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z
      .enum(["admin", "creator", "subscriber"], {
        errorMap: () => ({
          message: "Role must be admin, creator, or subscriber",
        }),
      })
      .optional()
      .default("subscriber"),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .email("Please provide a valid email")
      .toLowerCase(),
    password: z.string().min(1, "Password is required"),
  }),
});

export type SignupBody = z.infer<typeof signupSchema>["body"];
export type LoginBody = z.infer<typeof loginSchema>["body"];
