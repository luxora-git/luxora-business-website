'use client';

import { usePathname } from 'next/navigation';
import { useWhatsAppHref } from '@/lib/leads/whatsapp';

/**
 * FloatingWhatsApp — one always-available WhatsApp button, bottom-right, on
 * every page. Mounted once in the root layout.
 *
 * Hidden where another WhatsApp control already owns the corner:
 *  • /lp/* — the landing page has its own sticky Call / WhatsApp bar.
 *  • /estimate — the estimator has its own bottom navigation and ends on a
 *    prefilled WhatsApp hand-off.
 *  • service pages with StickyConsultationCTA — it shows Call / WhatsApp
 *    once the visitor scrolls past the hero; on mobile the floating button
 *    sits above that bar (see bottom offset).
 */
const HIDDEN_PREFIXES = ['/lp', '/estimate'];

export default function FloatingWhatsApp() {
  const pathname = usePathname() || '/';
  const href = useWhatsAppHref('Hi Luxora, I would like to discuss interior design for my home.');

  if (HIDDEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-contact-location="floating_button"
      aria-label="Chat with Luxora on WhatsApp"
      className="fixed right-4 bottom-[92px] md:right-7 md:bottom-28 z-[95] flex items-center justify-center w-14 h-14 rounded-full transition-transform duration-200 hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40"
      style={{ background: '#1FA855', boxShadow: '0 10px 28px rgba(20,60,35,0.30)' }}
    >
      <svg className="w-7 h-7" fill="#FFFFFF" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 0C5.373 0 0 5.373 0 12c0 2.137.557 4.142 1.527 5.882L0 24l6.305-1.502A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.78 9.78 0 01-5.022-1.378l-.36-.214-3.74.89.91-3.65-.236-.376A9.787 9.787 0 012.182 12c0-5.413 4.405-9.818 9.818-9.818S21.818 6.587 21.818 12 17.413 21.818 12 21.818zm5.385-7.343c-.295-.148-1.746-.86-2.016-.959-.27-.099-.467-.148-.664.148-.197.295-.762.959-.934 1.156-.172.197-.344.222-.639.074-.295-.148-1.246-.46-2.374-1.466-.877-.782-1.47-1.748-1.642-2.043-.172-.295-.018-.455.13-.603.148-.148.33-.384.495-.576.165-.193.22-.33.33-.55.11-.22.055-.41-.04-.576-.099-.165-.882-2.122-1.208-2.847-.32-.708-.645-.612-.886-.624l-.756-.013c-.247 0-.65.092-.882.34-.232.247-.886.866-.886 2.122 0 1.256.91 2.47 1.038 2.642.128.172 1.756 2.683 4.255 3.654 2.498.972 2.498.648 2.95.608.452-.04 1.453-.594 1.658-1.168.205-.575.205-1.067.144-1.168-.06-.1-.221-.16-.516-.31z" />
      </svg>
    </a>
  );
}
