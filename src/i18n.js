import { createI18n } from 'vue-i18n'
import ar from '@/locales/ar.json'
import en from '@/locales/en.json'
import homeAr from '@/locales/home.ar.json'
import homeEn from '@/locales/home.en.json'

const savedLocale = typeof localStorage !== 'undefined' 
  ? localStorage.getItem('locale') || 'ar' 
  : 'ar'

const i18n = createI18n({
  legacy: false,
  locale: savedLocale,
  fallbackLocale: 'ar',
  messages: {
    ar: { ...ar, home: homeAr },
    en: { ...en, home: homeEn }
  }
})

export default i18n
