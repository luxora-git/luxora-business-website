'use client';

import { useEffect, useState } from 'react';
import { luxoraContact } from '@/lib/content/global/contact';
import { getVisitorRef } from './attribution';

/**
 * WhatsApp click-to-chat links with a prefilled message.
 *
 * The message never contains the visitor's personal details (outbound link
 * URLs can be recorded by analytics); it carries only the page context and
 * the anonymous visitor ref (e.g. "LX-7F3A2C"), which sales can match to the
 * ad source stored with that browser's form leads.
 */
export function buildWhatsAppHref(message: string, ref?: string): string {
  const text = ref ? `${message} (Ref: ${ref})` : message;
  return `${luxoraContact.whatsapp.href}?text=${encodeURIComponent(text)}`;
}

/**
 * React hook: the WhatsApp href for `message`, with the visitor ref added
 * after mount (localStorage is browser-only, so the first server render uses
 * the plain message and the ref appears on hydration).
 */
export function useWhatsAppHref(message: string): string {
  const [ref, setRef] = useState('');
  useEffect(() => {
    setRef(getVisitorRef());
  }, []);
  return buildWhatsAppHref(message, ref || undefined);
}
