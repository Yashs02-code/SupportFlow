import React, { useState } from 'react';
import { createTicket } from '../api';
import { ArrowLeft, Send } from 'lucide-react';

export default function CreateTicket({ onCancel, onSubmitSuccess, onShowToast }) {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    subject: '',
    description: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const validate = () => {
    const newErrors = {};
    if (!formData.customerName.trim()) newErrors.customerName = 'Customer name is required';
    
    if (!formData.customerEmail.trim()) {
      newErrors.customerEmail = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.customerEmail)) {
      newErrors.customerEmail = 'Please enter a valid email address';
    }
    
    if (!formData.subject.trim()) newErrors.subject = 'Issue subject is required';
    if (!formData.description.trim()) newErrors.description = 'Issue description is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await createTicket(formData);
      // result: { success: true, ticket }
      onSubmitSuccess(result.ticket.ticketId);
    } catch (err) {
      console.error(err);
      setSubmitError(err.message || 'Failed to submit ticket. Please check your backend connection.');
      if (onShowToast) onShowToast(err.message || 'Failed to submit ticket', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* Breadcrumb / Back button */}
      <div className="breadcrumb" onClick={onCancel}>
        <ArrowLeft size={16} />
        <span>Back to Dashboard</span>
      </div>

      <div className="card" style={{ maxWidth: '750px', margin: '0 auto' }}>
        <h2 className="card-title" style={{ fontSize: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          Create New Support Ticket
        </h2>

        {submitError && (
          <div style={{ color: 'var(--danger)', padding: '1rem', backgroundColor: 'var(--danger-bg)', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', border: '1px solid rgba(239, 68, 68, 0.2)', fontSize: '0.9rem' }}>
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="customerName">Customer Name</label>
            <input
              type="text"
              id="customerName"
              name="customerName"
              className="form-input"
              placeholder="e.g. John Doe"
              value={formData.customerName}
              onChange={handleChange}
              style={errors.customerName ? { borderColor: 'var(--danger)' } : {}}
            />
            {errors.customerName && (
              <span style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '0.25rem', display: 'block' }}>{errors.customerName}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="customerEmail">Customer Email</label>
            <input
              type="email"
              id="customerEmail"
              name="customerEmail"
              className="form-input"
              placeholder="e.g. john@example.com"
              value={formData.customerEmail}
              onChange={handleChange}
              style={errors.customerEmail ? { borderColor: 'var(--danger)' } : {}}
            />
            {errors.customerEmail && (
              <span style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '0.25rem', display: 'block' }}>{errors.customerEmail}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="subject">Issue Subject</label>
            <input
              type="text"
              id="subject"
              name="subject"
              className="form-input"
              placeholder="Brief summary of the issue..."
              value={formData.subject}
              onChange={handleChange}
              style={errors.subject ? { borderColor: 'var(--danger)' } : {}}
            />
            {errors.subject && (
              <span style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '0.25rem', display: 'block' }}>{errors.subject}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">Detailed Description</label>
            <textarea
              id="description"
              name="description"
              className="form-textarea"
              placeholder="Describe the issue in details so our support agents can troubleshoot..."
              value={formData.description}
              onChange={handleChange}
              style={errors.description ? { borderColor: 'var(--danger)' } : {}}
            />
            {errors.description && (
              <span style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '0.25rem', display: 'block' }}>{errors.description}</span>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              <Send size={16} />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Ticket'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
