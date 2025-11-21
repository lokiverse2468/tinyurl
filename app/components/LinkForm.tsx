'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createLinkAction } from '../actions';
import ConfirmModal from './ConfirmModal';

export default function LinkForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [showForm, setShowForm] = useState(false);
  const [formErrors, setFormErrors] = useState<{ targetUrl?: string; code?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [duplicateData, setDuplicateData] = useState<{ existingLink: any; formData: FormData } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormErrors({});
    setErrorMessage('');
    setSuccessMessage('');

    const formData = new FormData(e.currentTarget);
    const targetUrl = formData.get('targetUrl') as string;
    const code = formData.get('code') as string;

    const errors: { targetUrl?: string; code?: string } = {};

    if (!targetUrl.trim()) {
      errors.targetUrl = 'URL is required';
    } else {
      try {
        new URL(targetUrl);
      } catch {
        errors.targetUrl = 'Invalid URL format';
      }
    }

    if (code) {
      if (!/^[A-Za-z0-9]{6,8}$/.test(code)) {
        errors.code = 'Code must be 6-8 alphanumeric characters';
      }
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);

    try {
      const result = await createLinkAction(formData, false);

      if (result.success) {
        setErrorMessage('');
        setFormErrors({});
        setSuccessMessage(result.message || 'Link created successfully!');
        
        setTimeout(() => {
          if (formRef.current) {
            formRef.current.reset();
          }
        }, 0);
        
        setTimeout(() => {
          setShowForm(false);
          setSuccessMessage('');
          setSubmitting(false);
          router.refresh();
        }, 800);
      } else {
        if (result.error === 'URL_ALREADY_EXISTS') {
          setSubmitting(false);
          setDuplicateData({ existingLink: result.existingLink, formData });
          setShowDuplicateModal(true);
        } else if (result.error === 'Code already exists') {
          setSubmitting(false);
          setFormErrors({ code: 'This code already exists' });
          setErrorMessage('');
          setSuccessMessage('');
        } else {
          setSubmitting(false);
          setErrorMessage(result.error || 'Failed to create link');
          setFormErrors({});
          setSuccessMessage('');
        }
      }
    } catch (error) {
      setSubmitting(false);
      setSuccessMessage('');
      setErrorMessage('Failed to create link');
      setFormErrors({});
    }
  };

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
      >
        Add Link
      </button>
    );
  }

  return (
    <div className="mb-6 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Create New Link</h2>
        <button
          onClick={() => {
            setShowForm(false);
            setFormErrors({});
            setErrorMessage('');
            setSuccessMessage('');
            setSubmitting(false);
          }}
          className="text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>

      {successMessage && !errorMessage && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-800 rounded-lg">
          {successMessage}
        </div>
      )}

      {errorMessage && !successMessage && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
          {errorMessage}
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="targetUrl" className="block text-sm font-medium text-gray-700 mb-1">
            Target URL *
          </label>
          <input
            type="url"
            id="targetUrl"
            name="targetUrl"
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              formErrors.targetUrl ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="https://example.com"
            required
          />
          {formErrors.targetUrl && (
            <p className="mt-1 text-sm text-red-600">{formErrors.targetUrl}</p>
          )}
        </div>

        <div>
          <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1">
            Custom Code (optional)
          </label>
          <input
            type="text"
            id="code"
            name="code"
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              formErrors.code ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Leave empty for auto-generated"
          />
          {formErrors.code && (
            <p className="mt-1 text-sm text-red-600">{formErrors.code}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">6-8 alphanumeric characters</p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? 'Creating...' : 'Create Link'}
        </button>
      </form>

      <ConfirmModal
        isOpen={showDuplicateModal}
        title="⚠️ Duplicate URL Detected"
        message={`This URL already has a short link!\n\nExisting short link: ${process.env.NEXT_PUBLIC_BASE_URL || (typeof window !== 'undefined' ? window.location.origin : '')}/${duplicateData?.existingLink?.code}\nCode: ${duplicateData?.existingLink?.code}\n\nDo you want to create another short link for this same URL?`}
        onConfirm={async () => {
          if (!duplicateData) return;
          
          setShowDuplicateModal(false);
          setSubmitting(true);
          setErrorMessage('');
          setSuccessMessage('');
          setFormErrors({});
          
          try {
            const forceResult = await createLinkAction(duplicateData.formData, true);
            
            if (forceResult && forceResult.success) {
              setErrorMessage('');
              setFormErrors({});
              setSuccessMessage(forceResult.message || 'Link created successfully!');
              const form = document.querySelector('form');
              if (form) form.reset();
              
              setTimeout(() => {
                setShowForm(false);
                setSuccessMessage('');
                setSubmitting(false);
                setDuplicateData(null);
                router.refresh();
              }, 800);
            } else {
              setSubmitting(false);
              setErrorMessage(forceResult?.error || 'Failed to create link');
              setSuccessMessage('');
              setDuplicateData(null);
            }
          } catch (error: any) {
            setSubmitting(false);
            setErrorMessage(error?.message || 'Failed to create link');
            setSuccessMessage('');
            setDuplicateData(null);
          }
        }}
        onCancel={() => {
          setShowDuplicateModal(false);
          setSubmitting(false);
          setSuccessMessage('');
          setErrorMessage('');
          setShowForm(false);
          setDuplicateData(null);
          router.refresh();
        }}
        confirmText="Create Another"
        cancelText="Use Existing"
      />
    </div>
  );
}

