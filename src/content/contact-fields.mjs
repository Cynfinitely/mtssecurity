// Keep the browser pattern and the API in sync. Allow international prefixes
// and common separators, with 6–17 digits including a possible 00 prefix.
export const phonePattern = String.raw`(?=(?:[^0-9]*[0-9]){6,17}[^0-9]*$)(?=.*[1-9]) *\+?[0-9 .\/\(\)\-]+`;

export const contactFields = {
  name: { max: 120, de: 'Name', en: 'Name' },
  phone: { max: 40, de: 'Telefonnummer', en: 'Phone number' },
  message: { max: 4000, de: 'Nachricht', en: 'Message' },
  email: { max: 254, de: 'E-Mail-Adresse', en: 'Email address' },
  object: {
    max: 120,
    de: 'Objekt- oder Veranstaltungsart',
    en: 'Property or event type',
  },
  location: { max: 120, de: 'Einsatzort', en: 'Location' },
  period: { max: 120, de: 'Zeitraum oder Turnus', en: 'Dates or frequency' },
  size: {
    max: 120,
    de: 'Größe oder Personenzahl',
    en: 'Size or number of attendees',
  },
};
