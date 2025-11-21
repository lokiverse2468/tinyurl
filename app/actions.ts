'use server';

import { revalidatePath } from 'next/cache';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export interface Link {
  code: string;
  target_url: string;
  total_clicks: number;
  last_clicked: string | null;
  created_at: string;
}

export async function getLinks(): Promise<Link[]> {
  try {
    const response = await fetch(`${API_URL}/api/links`, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(errorData.details || errorData.error || `Failed to fetch links: ${response.status}`);
    }
    
    return response.json();
  } catch (error: any) {
    if (error.message.includes('fetch')) {
      throw new Error(`Cannot connect to backend at ${API_URL}. Make sure backend is running on port 4000.`);
    }
    throw error;
  }
}

export async function getLink(code: string): Promise<Link | null> {
  const response = await fetch(`${API_URL}/api/links/${code}`, {
    cache: 'no-store',
  });
  if (!response.ok) {
    return null;
  }
  return response.json();
}

export async function createLinkAction(formData: FormData, forceCreate: boolean = false) {
  const targetUrl = formData.get('targetUrl') as string;
  const code = formData.get('code') as string | null;

  try {
    const response = await fetch(`${API_URL}/api/links`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetUrl,
        code: code || undefined,
        forceCreate: forceCreate || false,
      }),
    });

    const status = response.status;

    if (status === 201) {
      try {
        await response.json();
      } catch (e) {
      }
      revalidatePath('/');
      return {
        success: true,
        message: 'Link created successfully!',
      };
    }

    const data = await response.json().catch(() => ({}));

    if (status === 409) {
      if (data.error === 'URL_ALREADY_EXISTS') {
        return {
          error: 'URL_ALREADY_EXISTS',
          existingLink: data.existingLink,
          message: data.message,
          success: false,
        };
      }
      return {
        error: 'Code already exists',
        success: false,
      };
    }

    return {
      error: data.error || `Failed to create link (${status})`,
      success: false,
    };
  } catch (error: any) {
    return {
      error: error?.message || 'Failed to create link',
      success: false,
    };
  }
}

export async function deleteLinkAction(code: string) {
  const response = await fetch(`${API_URL}/api/links/${code}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const data = await response.json();
    return { error: data.error || 'Failed to delete link', success: false };
  }

  revalidatePath('/');
  return { success: true };
}

