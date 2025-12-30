import { z } from "zod";

export const createContentSchema = z.object({
  body: z.object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(200, "Title must be less than 200 characters"),
    description: z
      .string()
      .trim()
      .max(1000, "Description must be less than 1000 characters")
      .optional(),
    type: z
      .enum(["video", "article", "course", "other"], {
        errorMap: () => ({
          message: "Type must be video, article, course, or other",
        }),
      })
      .optional()
      .default("other"),
    url: z
      .union([z.string().url("URL must be a valid URL"), z.literal("")])
      .optional()
      .transform((val) => (val === "" ? undefined : val)),
  }),
});

export const updateContentSchema = z.object({
  body: z.object({
    title: z
      .string()
      .trim()
      .min(1, "Title cannot be empty")
      .max(200, "Title must be less than 200 characters")
      .optional(),
    description: z
      .string()
      .trim()
      .max(1000, "Description must be less than 1000 characters")
      .optional(),
    type: z
      .enum(["video", "article", "course", "other"], {
        errorMap: () => ({
          message: "Type must be video, article, course, or other",
        }),
      })
      .optional(),
    url: z
      .union([z.string().url("URL must be a valid URL"), z.literal("")])
      .optional()
      .transform((val) => (val === "" ? undefined : val)),
    isActive: z.boolean().optional(),
  }),
});

export type CreateContentBody = z.infer<typeof createContentSchema>["body"];
export type UpdateContentBody = z.infer<typeof updateContentSchema>["body"];
