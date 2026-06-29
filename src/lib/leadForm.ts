import { z } from "zod";

/**
 * Shared validation for every public lead form that hits the
 * `send-contact-email` Supabase Edge Function. Keeps payloads bounded and
 * well-formed so the function isn't an open relay for spam / oversized input.
 */
export const leadFormSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(150),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+0-9()\-\s]*$/, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  message: z.string().trim().min(1, "Please enter a message").max(2000),
  // Honeypot: real users never see/fill this; bots usually do.
  company: z.string().max(0).optional().or(z.literal("")),
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;

export type LeadFieldErrors = Partial<Record<"name" | "email" | "phone" | "message", string>>;

export type LeadSubmission =
  | { status: "send"; payload: { name: string; email: string; phone: string; message: string } }
  | { status: "invalid"; error: string; fieldErrors: LeadFieldErrors }
  | { status: "drop" };

/**
 * Validates and strips the honeypot field.
 * - "send": clean payload ready for the network call.
 * - "invalid": first human-readable validation error.
 * - "drop": honeypot tripped — show fake success, send nothing.
 */
export function prepareLeadSubmission(raw: {
  name: string;
  email: string;
  phone?: string;
  message: string;
  company?: string;
}): LeadSubmission {
  const parsed = leadFormSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: LeadFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as keyof LeadFieldErrors;
      if (field && field !== "name" && field !== "email" && field !== "phone" && field !== "message") continue;
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return {
      status: "invalid",
      error: parsed.error.issues[0]?.message ?? "Invalid input",
      fieldErrors,
    };
  }
  if (parsed.data.company) {
    return { status: "drop" };
  }
  return {
    status: "send",
    payload: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone ?? "",
      message: parsed.data.message,
    },
  };
}
