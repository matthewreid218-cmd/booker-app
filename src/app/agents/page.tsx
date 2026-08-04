'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { upsert } from '@/lib/db/local-store';
import { v4 as uuid } from 'uuid';
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from '@/lib/integrations/notifications';

const schema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  phone: z.string().min(7, 'Enter a valid phone number'),
  email: z.string().email('Enter a valid email'),
  parish: z.enum(['May Pen', 'Mandeville']),
  servicesOffered: z.array(z.string()).min(1, 'Choose at least one service'),
  hasTransport: z.enum(['yes', 'no']),
  hasTradeCredentials: z.enum(['yes', 'no', 'not_applicable']),
  consentScreening: z.literal(true, { errorMap: () => ({ message: 'Consent is required to apply' }) }),
});

type FormValues = z.infer<typeof schema>;

const SERVICE_OPTIONS = [
  'Standard Laundry', 'Wash Only', 'Two-Load Bundle', 'Pressing', 'Bulky Items', 'Baby & Sensitive Care',
  'Electrical', 'Plumbing', 'AC Installation', 'Handyman', 'Landscaping / Yard', 'House Cleaning',
];

export default function AgentsPage() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { servicesOffered: [] },
  });

  function onSubmit(values: FormValues) {
    upsert('provider_applications', {
      id: uuid(),
      ...values,
      status: 'pending_verification',
      createdAt: new Date().toISOString(),
    });
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="text-4xl mb-3">🎉</div>
        <h1 className="font-display text-2xl font-semibold text-booker-navy">Application received</h1>
        <p className="text-sm text-booker-grey mt-2">
          We&apos;ll be in touch with next steps for identity verification and orientation. In production this
          triggers a real onboarding email and adds you to the admin verification queue.
        </p>
        <a href={buildWhatsAppLink(WHATSAPP_MESSAGES.agentApplication)} target="_blank" rel="noreferrer" className="btn-secondary mt-6 inline-flex">
          Message us on WhatsApp too
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 sm:px-6 py-12">
      <h1 className="font-display text-3xl font-bold text-booker-navy">Become a Booker Pro</h1>
      <p className="text-sm text-booker-grey mt-2">
        Flexible hours, real pay. Laundry, trades, cleaning and landscaping professionals can apply. We
        don&apos;t promise guaranteed income — you build it through completed jobs and ratings.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 card p-6 space-y-4">
        <Field label="Full name" error={errors.fullName?.message}>
          <input {...register('fullName')} className="input" />
        </Field>
        <Field label="Phone number" error={errors.phone?.message}>
          <input {...register('phone')} className="input" placeholder="876 555 0123" />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input {...register('email')} className="input" type="email" />
        </Field>
        <Field label="Home base" error={errors.parish?.message}>
          <select {...register('parish')} className="input">
            <option value="May Pen">May Pen / Clarendon</option>
            <option value="Mandeville">Mandeville / Manchester</option>
          </select>
        </Field>

        <div>
          <label className="text-sm font-medium text-booker-navy">Services you can offer</label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {SERVICE_OPTIONS.map((s) => (
              <label key={s} className="flex items-center gap-2 text-sm">
                <input type="checkbox" value={s} {...register('servicesOffered')} className="w-4 h-4" />
                {s}
              </label>
            ))}
          </div>
          {errors.servicesOffered && <p className="text-xs text-red-600 mt-1">{errors.servicesOffered.message}</p>}
        </div>

        <Field label="Do you have your own transport?" error={errors.hasTransport?.message}>
          <select {...register('hasTransport')} className="input">
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </Field>

        <Field label="Do you hold a trade licence or certification (electrical, plumbing, gas, etc.)?" error={errors.hasTradeCredentials?.message}>
          <select {...register('hasTradeCredentials')} className="input">
            <option value="not_applicable">Not applicable — I offer laundry, cleaning or general services</option>
            <option value="yes">Yes, I hold a relevant licence/certification</option>
            <option value="no">No</option>
          </select>
        </Field>
        <p className="text-xs text-booker-grey -mt-2">
          Regulated trade work (electrical, gas, plumbing) requires an admin-verified credential before you can
          accept jobs in that category — this keeps both you and customers protected.
        </p>

        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" {...register('consentScreening')} className="w-4 h-4 mt-0.5" />
          <span>
            I consent to identity verification and a background screening as part of the Booker Pro application
            process.
          </span>
        </label>
        {errors.consentScreening && <p className="text-xs text-red-600">{errors.consentScreening.message}</p>}

        <p className="text-xs text-booker-grey">
          Document upload (ID, certificates, proof of address, references) runs through Supabase Storage with
          signed URLs once a Supabase project is connected — see the README for setup.
        </p>

        <button type="submit" className="btn-primary w-full">Submit application</button>
      </form>

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid #eef3ff;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
        }
      `}</style>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-sm font-medium text-booker-navy">{label}</label>
      <div className="mt-1">{children}</div>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
