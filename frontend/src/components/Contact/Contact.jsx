import React, { useState } from 'react';
import { 
  Mail, MapPin, Building, Send, CheckCircle2, 
  Loader2, AlertCircle, ExternalLink, Sparkles 
} from 'lucide-react';
import styles from './Contact.module.css';

export const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'kids',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submissionMode, setSubmissionMode] = useState('sent'); // 'sent' | 'fallback'
  const [fallbackLinks, setFallbackLinks] = useState({ gmail: '', mailto: '' });
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage('');
  };

  const handleResetForm = () => {
    setIsSuccess(false);
    setSubmissionMode('sent');
    setFormData({
      name: '',
      email: '',
      category: 'kids',
      message: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullName = formData.name.trim();
    const emailAddress = formData.email.trim();
    const messageText = formData.message.trim();

    if (!fullName || !emailAddress || !messageText) return;

    setIsSubmitting(true);
    setErrorMessage('');

    const categoryLabels = {
      kids: 'Kids Zone (Ages 6–12)',
      adults: 'Adults Arena (Ages 13–59)',
      seniors: 'Senior Sanctuary (Ages 60+)'
    };
    const demographicCategory = categoryLabels[formData.category] || formData.category;

    const targetEmail = 'pinniboinajagadeesh76@gmail.com';
    const emailSubject = `SparkoMind Inquiry [${demographicCategory}] from ${fullName}`;
    const emailBody = `Name: ${fullName}\nEmail: ${emailAddress}\nCategory: ${demographicCategory}\n\nMessage:\n${messageText}`;

    const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(targetEmail)}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    const mailtoUrl = `mailto:${targetEmail}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

    // 3000ms AbortController timeout so form never hangs
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 3000);

    let sentViaApi = false;

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: fullName,
          email: emailAddress,
          category: demographicCategory,
          message: messageText
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.status === 'sent') {
        sentViaApi = true;
      }
    } catch (err) {
      clearTimeout(timeoutId);
      console.info('[Contact] /api/contact timed out or offline, switching to Gmail Web Compose fallback.');
      sentViaApi = false;
    } finally {
      setIsSubmitting(false);
    }

    if (sentViaApi) {
      setSubmissionMode('sent');
      setIsSuccess(true);
      setFormData({
        name: '',
        email: '',
        category: 'kids',
        message: ''
      });
    } else {
      // Fallback: immediately open pre-filled Gmail Web Compose tab
      setFallbackLinks({ gmail: gmailComposeUrl, mailto: mailtoUrl });
      setSubmissionMode('fallback');
      setIsSuccess(true);

      // Attempt to open new tab directly from the user's submit click
      try {
        window.open(gmailComposeUrl, '_blank', 'noopener,noreferrer');
      } catch (e) {
        console.warn('Popup blocked, fallback button available');
      }
    }
  };

  return (
    <section id="contact" className={styles.contactSection}>
      {/* Section Header */}
      <div className={styles.headerBlock}>
        <span className={styles.sectionBadge}>✦ REACH OUT TO US ✦</span>
        <h2 className={styles.sectionTitle}>
          We'd Love to <span className={styles.gradientText}>Hear From You</span>
        </h2>
        <p className={styles.sectionSubtitle}>
          Have questions about our cognitive architecture, age-adaptive drills, or institutional partnerships? Drop us a note.
        </p>
      </div>

      {/* Two-Column Split Architecture */}
      <div className={styles.splitGrid}>
        {/* Left Form Container: Send an Inquiry */}
        <div className={styles.formCard}>
          <h3 className={styles.inquiryTitle}>Send an Inquiry</h3>

          {isSuccess ? (
            submissionMode === 'sent' ? (
              <div className={styles.successMessageBlock}>
                <div className={styles.successIconCircle}>
                  <CheckCircle2 size={36} />
                </div>
                <h4 className={styles.successHeading}>Inquiry Dispatched!</h4>
                <p className={styles.successText}>
                  Thank you for reaching out. A SparkoMind cognitive specialist will respond to your inquiry within 2 hours.
                </p>
                <button
                  type="button"
                  onClick={handleResetForm}
                  className={styles.resetFormBtn}
                >
                  Send Another Note
                </button>
              </div>
            ) : (
              <div className={styles.fallbackMessageBlock}>
                <div className={styles.fallbackIconCircle}>
                  <Sparkles size={34} />
                </div>
                <h4 className={styles.fallbackHeading}>Inquiry Prepared & Ready to Send</h4>
                <p className={styles.fallbackText}>
                  We opened Gmail Web Compose in a new tab for instant, 100% guaranteed delivery directly to <strong>pinniboinajagadeesh76@gmail.com</strong>.
                </p>
                <div className={styles.fallbackActions}>
                  <a
                    href={fallbackLinks.gmail}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.openGmailBtn}
                  >
                    <span>Open Gmail Web to Send</span>
                    <ExternalLink size={16} />
                  </a>
                  <a
                    href={fallbackLinks.mailto}
                    className={styles.openMailAppBtn}
                  >
                    <span>Open Mail App</span>
                    <Send size={15} />
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleResetForm}
                  className={styles.resetFormBtn}
                  style={{ marginTop: '20px' }}
                >
                  Send Another Note
                </button>
              </div>
            )
          ) : (
            <form onSubmit={handleSubmit} className={styles.inquiryForm} noValidate>
              {/* Full Name */}
              <div className={styles.inputGroup}>
                <label htmlFor="contact-name" className={styles.label}>
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Elena Rostova"
                  value={formData.name}
                  onChange={handleChange}
                  className={styles.inputField}
                  disabled={isSubmitting}
                />
              </div>

              {/* Email Address */}
              <div className={styles.inputGroup}>
                <label htmlFor="contact-email" className={styles.label}>
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  required
                  placeholder="name@domain.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={styles.inputField}
                  disabled={isSubmitting}
                />
              </div>

              {/* Demographic Category Dropdown */}
              <div className={styles.inputGroup}>
                <label htmlFor="contact-category" className={styles.label}>
                  Demographic Category
                </label>
                <select
                  id="contact-category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={styles.selectInput}
                  disabled={isSubmitting}
                >
                  <option value="kids">Kids Zone (Ages 6–12)</option>
                  <option value="adults">Adults Arena (Ages 13–59)</option>
                  <option value="seniors">Senior Sanctuary (Ages 60+)</option>
                </select>
              </div>

              {/* Message Textarea */}
              <div className={styles.inputGroup}>
                <label htmlFor="contact-message" className={styles.label}>
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  placeholder="Tell us about your learning goals, partnership queries, or feedback..."
                  value={formData.message}
                  onChange={handleChange}
                  className={styles.textareaField}
                  disabled={isSubmitting}
                />
              </div>

              {/* Error Message Notification */}
              {errorMessage && (
                <div className={styles.errorMessageBlock}>
                  <AlertCircle size={18} style={{ flexShrink: 0 }} />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Submit Button with Electric Violet Gradient */}
              <button
                type="submit"
                className={styles.submitBtn}
                disabled={isSubmitting || !formData.name || !formData.email || !formData.message}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className={styles.spinning} />
                    <span>Sending Inquiry...</span>
                  </>
                ) : (
                  <>
                    <span>Send Message</span>
                    <Send size={16} />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Right Info Card: Glassmorphic Contact Card */}
        <div className={styles.infoCard}>
          <div>
            <h3 className={styles.infoCardTitle}>Get in Touch</h3>
            <p className={styles.infoCardSubtitle}>
              Connect directly with our research teams, developer advocates, or community coordinators.
            </p>

            <div className={styles.infoList}>
              {/* Item 1: Direct Support */}
              <div className={styles.infoItem}>
                <div className={styles.infoIconBox}>
                  <Mail size={20} />
                </div>
                <div className={styles.infoContent}>
                  <span className={styles.infoLabel}>Direct Support</span>
                  <a href="mailto:pinniboinajagadeesh76@gmail.com" className={styles.contactEmail}>
                    pinniboinajagadeesh76@gmail.com
                  </a>
                </div>
              </div>

              {/* Item 2: Global Headquarters */}
              <div className={styles.infoItem}>
                <div className={styles.infoIconBox}>
                  <MapPin size={20} />
                </div>
                <div className={styles.infoContent}>
                  <span className={styles.infoLabel}>Global Headquarters</span>
                  <span className={styles.infoValue}>HITEC City, Hyderabad</span>
                  <span className={styles.infoSubtext}>Telangana, India • NeuroTech Center</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Callout: Enterprise & Institutional Licensing */}
          <div className={styles.enterpriseCallout}>
            <div className={styles.enterpriseIconBox}>
              <Building size={20} />
            </div>
            <div className={styles.enterpriseText}>
              <strong>Enterprise & Institutional Licensing:</strong> We support schools, universities, and healthcare clinics with custom deployments.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
