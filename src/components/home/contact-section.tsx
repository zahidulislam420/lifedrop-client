"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/react";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { TextAreaFormField } from "@/components/forms/textarea-form-field";
import { TextFormField } from "@/components/forms/text-form-field";
import { useToast } from "@/components/providers/toast-provider";
import { SectionHeading } from "@/components/ui/page-header";
import { apiFetch, errorMessage } from "@/lib/api";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/constants";
import { applyServerErrors } from "@/lib/form";
import { contactSchema, type ContactValues } from "@/lib/validators";

export function ContactSection() {
  const { toast } = useToast();
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "" },
  });

  async function onSubmit(values: ContactValues) {
    try {
      await apiFetch("/contact", { method: "POST", body: values });
      toast({
        title: "Message sent",
        description: "Thanks for reaching out — our team will reply as soon as possible.",
        variant: "success",
      });
      reset();
    } catch (err) {
      if (applyServerErrors(err, setError)) return;
      toast({
        title: "Could not send your message",
        description: errorMessage(err),
        variant: "error",
      });
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
      <div>
        <SectionHeading
          eyebrow="Contact us"
          title="Questions, partnerships or feedback?"
          description="We're here to help donors, recipients and hospitals across Bangladesh. Send us a message and we'll get back to you."
        />

        <ul className="mt-8 space-y-3">
          <li>
            <a
              href={`tel:${CONTACT_PHONE.replace(/[^+\d]/g, "")}`}
              className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-brand/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-bright">
                <Phone className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium uppercase tracking-wider text-muted">
                  Helpline
                </span>
                <span className="block font-display text-base font-semibold tabular-nums text-foreground">
                  {CONTACT_PHONE}
                </span>
              </span>
            </a>
          </li>
          <li>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-brand/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-bright">
                <Mail className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium uppercase tracking-wider text-muted">
                  Email
                </span>
                <span className="block truncate font-display text-base font-semibold text-foreground">
                  {CONTACT_EMAIL}
                </span>
              </span>
            </a>
          </li>
          <li className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-secondary text-muted">
              <MapPin className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block text-xs font-medium uppercase tracking-wider text-muted">
                Based in
              </span>
              <span className="block font-display text-base font-semibold text-foreground">
                Dhaka, Bangladesh
              </span>
            </span>
          </li>
          <li className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-secondary text-muted">
              <Clock className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block text-xs font-medium uppercase tracking-wider text-muted">
                Helpline hours
              </span>
              <span className="block font-display text-base font-semibold text-foreground">
                Saturday – Thursday, 9:00 AM – 6:00 PM
              </span>
            </span>
          </li>
        </ul>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        aria-label="Contact form"
        className="rounded-3xl border border-border bg-surface p-6 sm:p-8"
      >
        <h3 className="font-display text-lg font-bold text-foreground">Send a message</h3>
        <p className="mt-1 text-sm text-muted">
          Fields marked as required must be filled in. We usually reply within one working day.
        </p>

        <div className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextFormField
              control={control}
              name="name"
              label="Your name"
              placeholder="e.g. Ayesha Rahman"
              autoComplete="name"
              isRequired
            />
            <TextFormField
              control={control}
              name="email"
              type="email"
              label="Email address"
              placeholder="you@example.com"
              autoComplete="email"
              isRequired
            />
          </div>
          <TextAreaFormField
            control={control}
            name="message"
            label="Message"
            placeholder="How can we help?"
            rows={5}
            isRequired
          />
        </div>

        <div className="mt-6 flex justify-end">
          <Button type="submit" variant="primary" isPending={isSubmitting}>
            {!isSubmitting ? <Send className="size-4" aria-hidden /> : null}
            Send message
          </Button>
        </div>
      </form>
    </div>
  );
}
