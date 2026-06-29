import { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { prepareLeadSubmission, type LeadFieldErrors } from "@/lib/leadForm";
import { TextField, TextAreaField } from "@/components/forms/FormFields";

interface QuoteFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const QuoteFormDialog = ({ open, onOpenChange }: QuoteFormDialogProps) => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "", company: "" });
  const [errors, setErrors] = useState<LeadFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearError = (field: keyof LeadFieldErrors) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const prepared = prepareLeadSubmission(form);
    if (prepared.status === "invalid") {
      setErrors(prepared.fieldErrors);
      const first = (["name", "email", "phone", "message"] as const).find((f) => prepared.fieldErrors[f]);
      if (first) document.getElementById(`quote-${first}`)?.focus();
      return;
    }
    setErrors({});
    setIsSubmitting(true);
    try {
      if (prepared.status === "drop") {
        toast.success("Message sent! We'll get back to you shortly.");
        setForm({ name: "", email: "", phone: "", message: "", company: "" });
        onOpenChange(false);
        return;
      }
      const { error } = await supabase.functions.invoke("send-contact-email", {
        body: prepared.payload,
      });
      if (error) throw error;
      if (typeof (window as any).gtag_report_conversion === "function") {
        (window as any).gtag_report_conversion();
      }
      toast.success("Message sent! We'll get back to you shortly.");
      setForm({ name: "", email: "", phone: "", message: "", company: "" });
      onOpenChange(false);
    } catch (err) {
      console.error("Submit error:", err);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => onOpenChange(false)}
          />

          <div className="relative min-h-full flex items-start sm:items-center justify-center p-4 sm:p-6">
          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative w-full max-w-lg my-4 rounded-2xl border border-border bg-card p-6 sm:p-9 shadow-2xl"
          >
            {/* Close button */}
            <button
              onClick={() => onOpenChange(false)}
              className="absolute top-3 right-3 inline-flex items-center justify-center h-11 w-11 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <h3 className="text-xl font-display font-bold mb-1">Get a Quote</h3>
            <p className="text-xs text-muted-foreground mb-7">
              Fill out the form below and our team will respond within 24 hours.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Honeypot — hidden from users, catches bots */}
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="absolute left-[-9999px] h-0 w-0 opacity-0"
              />
              <div className="grid sm:grid-cols-2 gap-4">
                <TextField
                  id="quote-name"
                  label="Full name"
                  placeholder="Jane Doe"
                  autoComplete="name"
                  required
                  error={errors.name}
                  value={form.name}
                  onChange={(e) => { setForm({ ...form, name: e.target.value }); clearError("name"); }}
                />
                <TextField
                  id="quote-email"
                  label="Email address"
                  type="email"
                  placeholder="jane@company.com"
                  autoComplete="email"
                  required
                  error={errors.email}
                  value={form.email}
                  onChange={(e) => { setForm({ ...form, email: e.target.value }); clearError("email"); }}
                />
              </div>
              <TextField
                id="quote-phone"
                label="Phone number"
                type="tel"
                inputMode="tel"
                placeholder="+971 50 000 0000"
                autoComplete="tel"
                error={errors.phone}
                value={form.phone}
                onChange={(e) => { setForm({ ...form, phone: e.target.value }); clearError("phone"); }}
              />
              <TextAreaField
                id="quote-message"
                label="Your message"
                placeholder="Tell us what you're looking for…"
                required
                rows={4}
                error={errors.message}
                value={form.message}
                onChange={(e) => { setForm({ ...form, message: e.target.value }); clearError("message"); }}
              />
              <Button type="submit" size="lg" className="w-full gap-2 mt-2" disabled={isSubmitting}>
                {isSubmitting ? "Sending..." : "Send Message"} {!isSubmitting && <ArrowRight size={16} />}
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                className="w-full gap-2 border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366]/10 hover:text-[#25D366] hover:border-[#25D366]/50"
                asChild
              >
                <a href="https://wa.me/971525162572" target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={18} /> Chat on WhatsApp
                </a>
              </Button>
            </form>
          </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default QuoteFormDialog;
