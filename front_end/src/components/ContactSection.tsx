import { useState } from 'react';
import { Button } from './ui/button';
import SectionHeading from './SectionHeading';

const fieldClass =
  'w-full rounded-md border border-input bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-2 focus:ring-ring/30';

const ContactSection = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setIsSent(true);
    setTimeout(() => {
      setIsSent(false);
      setFormData({ name: '', email: '', message: '' });
    }, 3000);
  };

  return (
    <div className="border-b border-border bg-secondary">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 md:py-28 lg:grid-cols-12 lg:gap-16 lg:px-12">
        <div className="flex flex-col gap-8 lg:col-span-5">
          <SectionHeading
            eyebrow="Connect"
            title={<>Get in <span className="gradient-text">touch</span></>}
            intro="Have questions about academic analytics, career roadmaps, or integration for your institute? Send us a message and our support team will get back to you within 24 hours."
          />

          <dl className="flex flex-col gap-5 border-t-2 border-foreground pt-5">
            <div>
              <dt className="text-sm font-bold text-muted-foreground">Email us</dt>
              <dd className="font-display text-xl">support@pathfinder.com</dd>
            </div>
            <div>
              <dt className="text-sm font-bold text-muted-foreground">Our location</dt>
              <dd className="font-display text-xl">Gujarat, India</dd>
            </div>
            <div>
              <dt className="text-sm font-bold text-muted-foreground">Live support</dt>
              <dd className="font-display text-xl">Monday to Friday, 9 AM – 6 PM</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5 border border-border bg-card p-6 md:p-8">
            <div className="flex flex-col gap-2">
              <label htmlFor="contact-name" className="text-sm font-bold">Your name</label>
              <input
                id="contact-name"
                type="text"
                required
                placeholder="Enter your name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-email" className="text-sm font-bold">Email address</label>
              <input
                id="contact-email"
                type="email"
                required
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-message" className="text-sm font-bold">Message</label>
              <textarea
                id="contact-message"
                required
                rows={4}
                placeholder="Describe your inquiry..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className={`${fieldClass} resize-none`}
              />
            </div>

            <Button type="submit" disabled={isSent} size="lg" className="w-full">
              {isSent ? 'Message sent' : 'Send message'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactSection;
