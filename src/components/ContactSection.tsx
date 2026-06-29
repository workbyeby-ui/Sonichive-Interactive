import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useRef } from "react";
import { toast } from "sonner";
import lifestyleMeeting from "@/assets/lifestyle-meeting.jpg";
import { supabase } from "@/integrations/supabase/client";
import { prepareLeadSubmission, type LeadFieldErrors } from "@/lib/leadForm";
import { TextField } from "@/components/forms/FormFields";

const ContactSection = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", location: "", company: "" });
  const [errors, setErrors] = useState<LeadFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [30, -30]);

  const clearError = (field: keyof LeadFieldErrors) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const prepared = prepareLeadSubmission({
      name: form.name,
      email: form.email,
      phone: form.phone,
      message: form.location ? `Location: ${form.location}` : "Homepage enquiry",
      company: form.company,
    });
    if (prepared.status === "invalid") {
      setErrors(prepared.fieldErrors);
      const first = (["name", "email", "phone"] as const).find((f) => prepared.fieldErrors[f]);
      if (first) document.getElementById(`home-${first}`)?.focus();
      return;
    }
    setErrors({});
    setIsSubmitting(true);
    try {
      if (prepared.status === "send") {
        const { error } = await supabase.functions.invoke("send-contact-email", {
          body: prepared.payload,
        });
        if (error) throw error;
        if (typeof (window as any).gtag_report_conversion === "function") {
          (window as any).gtag_report_conversion();
        }
      }
      toast.success("Thanks! We'll be in touch shortly.");
      setForm({ name: "", email: "", phone: "", location: "", company: "" });
      setErrors({});
    } catch (err) {
      console.error("Submit error:", err);
      toast.error("Failed to send. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 md:py-20" ref={ref}>
      <div className="container mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Image side */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative rounded-2xl overflow-hidden aspect-[4/5] hidden lg:block"
          >
            <motion.img
              src={lifestyleMeeting}
              alt="Team collaboration"
              className="w-full h-full object-cover"
              style={{ y: imgY, scale: 1.1 }}
            />
            
            <div className="absolute bottom-8 left-8 right-8">
              <p className="text-xs font-mono text-primary tracking-[0.2em] uppercase mb-2">Trusted by</p>
              <p className="text-2xl font-display font-bold">500+ teams worldwide</p>
            </div>
          </motion.div>

          {/* Form side */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <p className="text-xs tracking-[0.3em] uppercase text-primary font-mono mb-4">Get Started</p>
            <h2 className="text-4xl sm:text-5xl font-display font-bold tracking-tight mb-4">Let's talk.</h2>
            <p className="text-muted-foreground text-sm mb-10">
              Ready to transform your workspace? Reach out and we'll tailor a solution.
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
                  id="home-name"
                  label="Name"
                  placeholder="Jane Doe"
                  autoComplete="name"
                  required
                  error={errors.name}
                  value={form.name}
                  onChange={(e) => { setForm({ ...form, name: e.target.value }); clearError("name"); }}
                  className="bg-card"
                />
                <TextField
                  id="home-email"
                  label="Email address"
                  type="email"
                  placeholder="jane@company.com"
                  autoComplete="email"
                  required
                  error={errors.email}
                  value={form.email}
                  onChange={(e) => { setForm({ ...form, email: e.target.value }); clearError("email"); }}
                  className="bg-card"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <TextField
                  id="home-phone"
                  label="Phone number"
                  type="tel"
                  inputMode="tel"
                  placeholder="+971 50 000 0000"
                  autoComplete="tel"
                  error={errors.phone}
                  value={form.phone}
                  onChange={(e) => { setForm({ ...form, phone: e.target.value }); clearError("phone"); }}
                  className="bg-card"
                />
                <TextField
                  id="home-location"
                  label="Location"
                  placeholder="Dubai, UAE"
                  autoComplete="address-level2"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="bg-card"
                />
              </div>
              <Button type="submit" size="lg" className="w-full gap-2 mt-2" disabled={isSubmitting}>
                {isSubmitting ? "Sending..." : "Submit Enquiry"} {!isSubmitting && <ArrowRight size={16} />}
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
