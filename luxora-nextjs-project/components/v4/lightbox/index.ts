export { LightboxProvider, useLightbox } from './LightboxContext';
// PremiumLightbox itself is intentionally NOT re-exported: the provider
// lazy-loads it, and a value re-export here would pull it back into every
// bundle that imports this barrel.
export type { PremiumLightboxProps } from './PremiumLightbox';
export type {
  LightboxImage,
  LightboxMetaItem,
  LightboxRelatedLink,
  LightboxFaqItem,
  LightboxVariant,
  LightboxPanelContent,
  OpenLightboxOptions,
  LightboxAction,
  LightboxActions,
} from './types';
