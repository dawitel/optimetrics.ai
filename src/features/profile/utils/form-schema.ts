import { LanguagePreference, NotificationPreference } from "@prisma/client";
import * as z from "zod";

export const profileSchema = z.object({
  firstname: z
    .string()
    .min(3, { message: "First name must be at least 3 characters" }),
  lastname: z
    .string()
    .min(3, { message: "Last name must be at least 3 characters" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  contactno: z
    .string()
    .min(10, { message: "Please enter a valid contact number" }),
  country: z.string().min(1, { message: "Please select a country" }),
  city: z.string().min(1, { message: "Please select a city" }),
  notificationPreference: z.enum(
    [
      NotificationPreference.EMAIL,
      NotificationPreference.SMS,
      NotificationPreference.NONE,
    ],
    {
      errorMap: () => ({ message: "Please select a notification preference" }),
    },
  ),
  languagePreference: z
    .enum([
      LanguagePreference.EN,
      LanguagePreference.ES,
      LanguagePreference.FR,
      LanguagePreference.DE,
      LanguagePreference.ZH,
      LanguagePreference.AM,
    ])
    .default(LanguagePreference.EN),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
