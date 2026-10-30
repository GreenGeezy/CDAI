// Apply the adult condition to restored screens as well as navigation.
export function ageAllowedPage(page: string, adultConfirmed: boolean): string {
  return adultConfirmed || page === 'welcome' || page === 'adult' ? page : 'adult';
}
