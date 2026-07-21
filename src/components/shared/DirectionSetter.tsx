'use client';

import { useEffect } from 'react';
import { useLang } from '@/shared/i18n/LanguageProvider';

/**
 * Sets `dir` and `lang` on <html> based on the current language.
 */
export function DirectionSetter() {
  const { lang } = useLang();

  useEffect(() => {
    const html = document.documentElement;
    html.dir = lang === 'fa' ? 'rtl' : 'ltr';
    html.lang = lang;
  }, [lang]);

  return null;
}
