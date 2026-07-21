/**
 * Bilingual translations for the Auth Admin Frontend.
 */

import { resolveLanguage } from './language';

type Lang = 'fa' | 'en';

const translations: Record<string, Record<Lang, string>> = {
  // ── Navigation ────────────────────────────────────
  'nav.dashboard': { fa: 'داشبورد', en: 'Dashboard' },
  'nav.identity': { fa: 'هویت', en: 'Identity' },
  'nav.users': { fa: 'کاربران', en: 'Users' },
  'nav.sessions': { fa: 'نشست‌ها', en: 'Sessions' },
  'nav.accessControl': { fa: 'کنترل دسترسی', en: 'Access Control' },
  'nav.roles': { fa: 'نقش‌ها', en: 'Roles' },
  'nav.permissions': { fa: 'مجوزها', en: 'Permissions' },
  'nav.tenancy': { fa: 'چندمستاجری', en: 'Tenancy' },
  'nav.tenants': { fa: 'مستاجران', en: 'Tenants' },
  'nav.integrations': { fa: 'یکپارچه‌سازی', en: 'Integrations' },
  'nav.serviceClients': { fa: 'کلاینت‌های سرویس', en: 'Service Clients' },
  'nav.oauthProviders': { fa: 'ارائه‌دهندگان OAuth', en: 'OAuth Providers' },
  'nav.system': { fa: 'سیستم', en: 'System' },
  'nav.settings': { fa: 'تنظیمات', en: 'Settings' },
  'nav.loginLogs': { fa: 'گزارش ورود', en: 'Login Logs' },
  'nav.tools': { fa: 'ابزارها', en: 'Tools' },
  'nav.profile': { fa: 'پروفایل', en: 'Profile' },
  'nav.myProfile': { fa: 'پروفایل من', en: 'My Profile' },
  'nav.linkedAccounts': { fa: 'حساب‌های متصل', en: 'Linked Accounts' },
  'nav.mySessions': { fa: 'نشست‌های من', en: 'My Sessions' },

  // ── Header & layout ───────────────────────────────
  'header.admin': { fa: 'مدیر', en: 'Admin' },
  'header.logout': { fa: 'خروج', en: 'Logout' },
  'header.theme.light': { fa: 'تغییر به حالت روشن', en: 'Switch to light mode' },
  'header.theme.dark': { fa: 'تغییر به حالت تاریک', en: 'Switch to dark mode' },
  'header.lang.toEn': { fa: 'Switch to English', en: 'Switch to English' },
  'header.lang.toFa': { fa: 'تغییر به فارسی', en: 'تغییر به فارسی' },

  // ── Auth states ───────────────────────────────────
  'auth.checking': { fa: 'در حال بررسی احراز هویت...', en: 'Checking authentication...' },
  'auth.accessDenied': { fa: 'دسترسی غیرمجاز', en: 'Access Denied' },
  'auth.noPermission': {
    fa: 'شما مجوز دسترسی به این صفحه را ندارید.',
    en: "You don't have permission to access this page.",
  },
  'auth.goToDashboard': { fa: 'رفتن به داشبورد', en: 'Go to Dashboard' },
};

export function translateKey(key: string, lang: Lang): string {
  const entry = translations[key];
  if (!entry) return key;
  return entry[lang] ?? entry.en ?? key;
}

export function t(key: string): string {
  return translateKey(key, resolveLanguage());
}

export { translations };
