export { ConsultationModalProvider, useConsultationModal } from './ConsultationModalContext';
// ConsultationModal itself is intentionally NOT re-exported: the provider
// lazy-loads it, and a value re-export here would pull it (and framer-motion)
// back into every bundle that imports this barrel.
export type { ConsultationModalProps } from './ConsultationModal';
