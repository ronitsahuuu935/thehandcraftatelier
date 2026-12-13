import React, { useState } from "react";
import {
  ArrowUpRight,
  Gift,
  Heart,
  Leaf,
  Mail,
  MessageCircle,
  Send,
  UserRound,
} from "lucide-react";
import { customOrderPayload, isCustomOrderEnquiry } from "./lib/custom-orders.js";
import { supabase } from "./lib/supabase.js";
import "./contact.css";

export default function ContactUs({ contact }) {
  const [enquiryType, setEnquiryType] = useState("");
  const [prepared, setPrepared] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const openEmail = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const enquiry = fields.get("enquiry");
    setPrepared(false);
    setRequestSubmitted(false);
    setRequestError("");
    if (isCustomOrderEnquiry(enquiry)) {
      if (!supabase) {
        setRequestError(
          "Custom order requests are temporarily unavailable. Please contact us by email or WhatsApp.",
        );
        return;
      }
      let payload;
      try {
        payload = customOrderPayload({
          name: fields.get("name"),
          email: fields.get("email"),
          enquiry,
          message: fields.get("message"),
        });
      } catch (error) {
        setRequestError(error.message);
        return;
      }
      setSubmitting(true);
      try {
        const { error } = await supabase.from("custom_order_requests").insert(payload);
        if (error) throw error;
      } catch (error) {
        console.error("Could not submit custom order request.", error.message);
        setSubmitting(false);
        setRequestError(
          ["42P01", "PGRST205"].includes(error?.code)
            ? "Custom order requests aren’t set up yet. Please contact us by email or WhatsApp."
            : "We couldn’t submit your request. Please try again or contact us by email or WhatsApp.",
        );
        return;
      }
      setSubmitting(false);
      form.reset();
      setEnquiryType("");
      setRequestSubmitted(true);
      return;
    }
    const name = String(fields.get("name") || "").trim();
    const email = String(fields.get("email") || "").trim();
    const message = String(fields.get("message") || "").trim();
    const subject = `${enquiry} — ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setPrepared(true);
  };
  return (
    <main className="contact-page">
      <section className="contact-hero" aria-labelledby="contact-title">
        <div className="contact-hero-copy">
          <h1 id="contact-title">Contact Us</h1>
          <p className="contact-subtitle">
            <span />
            Let’s Get in Touch
            <span />
          </p>
          <p>
            Have a question, a custom order, or a special idea?
            <br />
            We’d love to hear from you!
          </p>
        </div>
        <svg className="contact-thread" viewBox="0 0 600 240" fill="none" aria-hidden="true">
          <path d="M0 222C130 250 170 100 260 162S400 201 435 90C450 45 489 30 482 13C465-20 422 40 450 63C474 85 524 13 501 3C475-8 479 53 470 82" />
        </svg>
      </section>
      <div className="contact-content">
        <section className="contact-message-panel" aria-labelledby="message-title">
          <div className="contact-panel-heading">
            <Leaf aria-hidden="true" />
            <h2 id="message-title">Send us a Message</h2>
            <Leaf aria-hidden="true" />
          </div>
          <p className="contact-form-intro">
            A little conversation is where something lovely begins.
          </p>
          <form
            className="contact-form"
            onSubmit={openEmail}
            onChange={() => {
              setPrepared(false);
              setRequestSubmitted(false);
              setRequestError("");
            }}
          >
            <div className="contact-form-pair">
              <label>
                <span>
                  <UserRound size={18} aria-hidden="true" />
                  Your Name *
                </span>
                <input
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={100}
                  placeholder="Your name"
                  pattern=".*\S.*"
                />
              </label>
              <label>
                <span>
                  <Mail size={18} aria-hidden="true" />
                  Your Email *
                </span>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  placeholder="you@example.com"
                />
              </label>
            </div>
            <label>
              <span>Enquiry Type *</span>
              <select
                name="enquiry"
                required
                value={enquiryType}
                onChange={(event) => setEnquiryType(event.target.value)}
              >
                <option value="" disabled>
                  Select an enquiry type
                </option>
                <option>Custom Embroidery</option>
                <option>Personalized Order</option>
                <option>Order Support</option>
                <option>General Enquiry</option>
              </select>
            </label>
            <label>
              <span>
                <MessageCircle size={18} aria-hidden="true" />
                Your Message *
              </span>
              <textarea
                name="message"
                required
                maxLength={3000}
                rows={5}
                placeholder="Tell us about your idea or how we can help…"
              />
            </label>
            <button className="contact-send" type="submit" disabled={submitting}>
              <Send size={20} aria-hidden="true" />
              {submitting
                ? "Sending request…"
                : isCustomOrderEnquiry(enquiryType)
                  ? "Submit Custom Request"
                  : "Prepare Email"}
            </button>
            <p className="contact-form-hint" aria-live="polite">
              {isCustomOrderEnquiry(enquiryType)
                ? "Your request will be sent securely to our team."
                : "Opens your email app with your message ready to send."}
            </p>
            {prepared && (
              <p className="contact-form-status" role="status">
                Send your draft from your email app. If no email app opens, you can reach us on
                WhatsApp instead.
              </p>
            )}
            {requestSubmitted && (
              <p className="contact-form-status" role="status">
                Your custom order request has been sent. We’ll contact you by email soon.
              </p>
            )}
            {requestError && (
              <p className="contact-form-status contact-form-error" role="alert">
                {requestError}
              </p>
            )}
          </form>
          <Leaf className="contact-panel-leaf" aria-hidden="true" />
        </section>
        <aside className="contact-details" aria-labelledby="contact-details-title">
          <h2 id="contact-details-title">Get in Touch</h2>
          <div className="contact-direct-links">
            {[
              {
                title: "Email Us",
                image: "/media/images/mail.webp",
                detail: contact.email,
                href: `mailto:${contact.email}`,
              },
              {
                title: "WhatsApp",
                image: "/media/images/whatsapp.webp",
                detail: contact.phoneLabel,
                href: contact.whatsapp,
                external: true,
              },
              {
                title: "Call Us",
                image: "/media/images/call.webp",
                detail: contact.phoneLabel,
                href: `tel:${contact.phone}`,
              },
            ].map(({ title, image, detail, href, external }) => (
              <a
                className="contact-direct-link"
                key={title}
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span className="contact-icon">
                  <img src={image} alt="" width="38" height="38" />
                </span>
                <span>
                  <strong>{title}</strong>
                  <span>{detail}</span>
                </span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            ))}
          </div>
          <section className="contact-instagram">
            <div className="contact-panel-heading">
              <Leaf aria-hidden="true" />
              <h2>Connect With Us</h2>
              <Leaf aria-hidden="true" />
            </div>
            <a href={contact.instagram} target="_blank" rel="noopener noreferrer">
              <img
                className="contact-instagram-logo"
                src="/media/images/instagram.webp"
                alt=""
                width="40"
                height="40"
              />
              <span>
                Follow us on Instagram<strong>@thehandcraftatelier</strong>
              </span>
              <ArrowUpRight size={22} aria-hidden="true" />
            </a>
            <span className="contact-lace" aria-hidden="true" />
          </section>
          <p className="contact-personal-note">
            Small stitches, thoughtful conversations.
            <br />
            <Heart size={18} aria-hidden="true" />
          </p>
        </aside>
      </div>
      <section className="contact-benefits" aria-label="How we can help">
        {[
          { Icon: Heart, title: "Custom Embroidery", detail: "Enquiries" },
          { Icon: Gift, title: "Personalized", detail: "Orders" },
          { Icon: Leaf, title: "General", detail: "Support" },
        ].map(({ Icon, title, detail }) => (
          <div key={title}>
            <Icon size={46} strokeWidth={1.1} aria-hidden="true" />
            <h2>
              {title}
              <br />
              {detail}
            </h2>
          </div>
        ))}
      </section>
      <div className="contact-stitched-edge" aria-hidden="true">
        <span>♡</span>
      </div>
    </main>
  );
}
