'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Languages, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLang, useT } from '@/shared/i18n/LanguageProvider';

export function HeaderControls() {
  const { lang, toggleLanguage } = useLang();
  const { t } = useT();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        title={theme === 'dark' ? t('header.theme.light') : t('header.theme.dark')}
      >
        {mounted && (theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />)}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleLanguage}
        title={lang === 'fa' ? t('header.lang.toEn') : t('header.lang.toFa')}
        className="gap-1.5 text-xs font-medium"
      >
        <Languages className="h-4 w-4" />
        <span className="hidden sm:inline">{lang === 'fa' ? 'Fa' : 'En'}</span>
      </Button>
    </>
  );
}
