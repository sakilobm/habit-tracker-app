import React from 'react';
import { LegalDocumentView } from '../../components/settings/LegalDocumentView';
import { PRIVACY_DOCUMENT } from '../../features/settings/constants/legalContent';

/**
 * Declarative Privacy Policy View Shell (< 150 lines)
 */
export default function PrivacyPolicyScreen() {
  return <LegalDocumentView document={PRIVACY_DOCUMENT} />;
}
