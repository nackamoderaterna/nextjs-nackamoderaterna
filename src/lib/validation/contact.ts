import * as z from "zod";

/**
 * Contact form fields, shared by the form (client) and /api/contact (server),
 * so both enforce the same rules and show the same Swedish messages.
 */
export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Namnet måste vara minst 2 tecken" })
    .max(100, { message: "Namnet får vara högst 100 tecken" }),
  email: z
    .email({ message: "Ange en giltig e-postadress" })
    .max(254, { message: "E-postadressen får vara högst 254 tecken" }),
  phone: z
    .string()
    .trim()
    .max(30, { message: "Telefonnumret får vara högst 30 tecken" })
    .optional(),
  message: z
    .string()
    .trim()
    .min(10, { message: "Meddelandet måste vara minst 10 tecken" })
    .max(5000, { message: "Meddelandet får vara högst 5 000 tecken" }),
  /** Honeypot: hidden from people, so only bots fill it in. */
  website: z.string().max(200).optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
