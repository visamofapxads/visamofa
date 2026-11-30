import { z } from 'zod';

const optionalDate = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v === '' ? null : v));

const optionalStr = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v === '' ? null : v));

const credentialString = (label) =>
  z
    .string({ required_error: `${label} is required.` })
    .trim()
    .min(4, `${label} must be at least 4 characters.`)
    .max(50, `${label} is too long.`)
    .regex(/^[a-zA-Z0-9-_/]+$/, `${label} contains invalid characters.`);

export const verifyVisaSchema = z.union([
  z.object({
    passportNumber: credentialString('Passport number'),
    referenceNumber: credentialString('Reference number'),
  }),
  z.object({
    searchType: z.enum([
      'passport_number',
      'visa_number',
      'visa_document_number',
      'application_number',
      'reference_number',
    ]),
    searchValue: credentialString('Primary search value'),
    secondaryValue: credentialString('Order / Reference number'),
  }),
]);

export const visaRecordSchema = z.object({
  applicant_name: z.string().trim().min(2, 'Applicant name is required.').max(120),
  passport_number: z
    .string()
    .trim()
    .min(4, 'Passport number is required.')
    .max(30)
    .transform((v) => v.toUpperCase()),
  reference_number: z
    .string()
    .trim()
    .min(4, 'Reference number is required.')
    .max(50)
    .transform((v) => v.toUpperCase()),
  visa_number: optionalStr,
  visa_type: z.string().trim().min(2).max(80).default('Single Entry'),
  nationality: z.string().trim().min(2, 'Nationality is required.').max(80),
  birth_date: optionalDate,
  passport_issue_date: optionalDate,
  passport_expiry_date: optionalDate,
  visa_issue_date: optionalDate,
  visa_expiry_date: optionalDate,
  place_of_issue: optionalStr,
  occupation: optionalStr,
  employer_name: optionalStr,
  visa_fees: optionalStr,
  application_number: optionalStr,
  order_number: optionalStr,
  visa_document_number: optionalStr,
  status: z.enum(['Active', 'Expired', 'Suspended', 'Pending']).default('Active'),
});

export const visaStatusUpdateSchema = z.object({
  status: z.enum(['Active', 'Expired', 'Suspended', 'Pending']),
});

export const contactMessageSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  phone: optionalStr,
  subject: z.string().trim().min(3, 'Subject is required.').max(160),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
  // Honeypot anti-spam field (must remain empty)
  website: z.string().max(0, 'Spam detected.').optional(),
});

export const contactStatusSchema = z.object({
  status: z.enum(['unread', 'read', 'replied', 'archived']),
  admin_notes: optionalStr,
});

export const slideSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(5).max(500),
  image_url: z.string().trim().min(1),
  cta_text: z.string().trim().min(1).max(60).default('Verify Visa Now'),
  cta_link: z.string().trim().min(1).max(200).default('/verify'),
  display_order: z.coerce.number().int().min(1).max(20).default(1),
  is_active: z.boolean().default(true),
});

export const stepSchema = z.object({
  step_number: z.coerce.number().int().min(1).max(10),
  title: z.string().trim().min(2).max(100),
  description: z.string().trim().min(5).max(400),
  icon_name: z.string().trim().min(2).max(50).default('FileCheck'),
  display_order: z.coerce.number().int().min(1).max(10).default(1),
  is_visible: z.boolean().default(true),
});

export const statisticSchema = z.object({
  stat_key: z.string().trim().min(2).max(60).optional(),
  label: z.string().trim().min(2).max(100),
  value_numeric: z.coerce.number().min(0),
  value_suffix: z.string().trim().max(15).default(''),
  description: z.string().trim().max(300).default(''),
  display_order: z.coerce.number().int().min(1).max(20).default(1),
  is_enabled: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  customer_name: z.string().trim().min(2).max(100),
  customer_country: z.string().trim().min(2).max(80),
  customer_image_url: optionalStr,
  review_text: z.string().trim().min(10).max(1000),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  display_order: z.coerce.number().int().min(1).max(100).default(1),
  is_published: z.boolean().default(true),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(2).max(50),
  url: z.string().trim().min(3).max(300),
  icon_name: z.string().trim().min(2).max(50).default('Globe'),
  display_order: z.coerce.number().int().min(1).max(20).default(1),
  is_active: z.boolean().default(true),
});
