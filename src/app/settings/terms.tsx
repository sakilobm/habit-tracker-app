import React from 'react';
import { LegalDocumentView } from '../../components/settings/LegalDocumentView';
import { TERMS_DOCUMENT } from '../../features/settings/constants/legalContent';

/**
 * Declarative Terms & Conditions View Shell (< 150 lines)
 */
export default function TermsScreen() {
  return <LegalDocumentView document={TERMS_DOCUMENT} />;
}
