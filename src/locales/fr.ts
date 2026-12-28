/**
 * react-calendar-datetime-picker/locales/fr
 * French texts for the locale prop
 */

import type { CalendarTranslations } from '../types/calendar'

export const fr: CalendarTranslations = {
  months: [
    'Janvier',
    'Février',
    'Mars',
    'Avril',
    'Mai',
    'Juin',
    'Juillet',
    'Août',
    'Septembre',
    'Octobre',
    'Novembre',
    'Décembre'
  ],
  weekdays: ['Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa'],
  direction: 'ltr',
  numbers: 'latin',
  labels: {
    today: "Aujourd'hui",
    clear: 'Effacer',
    ok: 'OK',
    nextMonth: 'suivant',
    previousMonth: 'précédent',
    selectMonth: 'Sélectionner mois',
    selectYear: 'Sélectionner année',
    from: 'De',
    to: 'À',
    timeFrom: 'De',
    timeTo: 'À',
    am: 'AM',
    pm: 'PM',
    selectDate: 'Sélectionner une date',
    selectDateRange: 'Sélectionner une plage de dates',
    selectMultipleDates: 'Sélectionner plusieurs dates',
    selectWeek: 'Sélectionner une semaine',
    openCalendar: 'Ouvrir le calendrier',
    hour: 'Heure',
    minute: 'Minute',
    amPm: 'AM/PM'
  },
  presetRanges: {
    yesterday: 'Hier',
    last7days: '7 derniers jours',
    last30days: '30 derniers jours',
    thisMonth: 'Ce mois',
    lastMonth: 'Mois dernier'
  }
}
