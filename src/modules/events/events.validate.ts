import { z } from "zod";

export const createEventSchema = z.object({
  title: z
    .string({ message: "Title is required" })
    .trim()
    .min(1, "Title is required")
    .max(255, "Title must be at most 255 characters"),

  description: z
    .string({ message: "Description is required" })
    .trim()
    .min(1, "Description is required"),

  category: z
    .string({ message: "Category is required" })
    .trim()
    .min(1, "Category is required")
    .max(100, "Category must be at most 100 characters"),

  date: z
    .string({ message: "Date is required" })
    .refine((val) => !Number.isNaN(new Date(val).getTime()), {
      message: "A valid date is required",
    }),

  location: z
    .string({ message: "Location is required" })
    .trim()
    .min(1, "Location is required")
    .max(500, "Location must be at most 500 characters"),

  total_seats: z
    .number({ message: "total_seats must be a number" })
    .int("total_seats must be an integer")
    .positive("total_seats must be greater than 0"),

  price: z
    .number({ message: "price must be a number" })
    .min(0, "price must be 0 or greater")
    .refine((val) => Number(val.toFixed(2)) === val, {
      message: "price can have at most 2 decimal places",
    }),
});

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(1, "Title cannot be empty"),
    description: z.string().trim().min(1, "Description cannot be empty"),
    category: z.string().trim().min(1, "Category cannot be empty"),
    date: z
      .string()
      .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date format"),
    location: z.string().trim().min(1, "Location cannot be empty"),
    total_seats: z
      .number()
      .int("total_seats must be an integer")
      .positive("total_seats must be greater than 0"),
    price: z
      .number()
      .min(0, "price cannot be negative")
      .refine(
        (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6,
        "price can have at most 2 decimal places",
      ),
  })
  .partial()
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: "At least one field is required",
  });

export type CreateEventPayload = z.infer<typeof createEventSchema>;
export type UpdateEventPayload = z.infer<typeof updateEventSchema>;
