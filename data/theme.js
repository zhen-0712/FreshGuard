// ─── data/theme.js ────────────────────────────────────────────────────────────
export const Colors = {
  primary:      '#F26419',
  primaryLight: '#FFF0E8',
  primaryDark:  '#D4540C',
  accent:       '#4CAF50',
  accentLight:  '#E8F5E9',
  white:        '#FFFFFF',
  background:   '#F4F4F6',
  cardBg:       '#FFFFFF',
  text:         '#1A1A1A',
  textSec:      '#666666',
  textLight:    '#999999',
  border:       '#EEEEEE',
  warning:      '#FF9500',
  danger:       '#FF3B30',
  success:      '#34C759',
  grey:         '#E5E5EA',
  greyDark:     '#8E8E93',
};

export const Shadow = {
  sm: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.07, shadowRadius: 4,  elevation: 2 },
  md: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.10, shadowRadius: 8,  elevation: 4 },
  lg: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.14, shadowRadius: 16, elevation: 8 },
};

export const getDaysLeft = (expiryDate) => {
  const diff = new Date(expiryDate) - new Date();
  return Math.ceil(diff / 86400000);
};

export const formatDaysLeft = (days) => {
  if (days < 0)    return 'Expired';
  if (days === 0)  return 'Expires today';
  if (days === 1)  return 'Expires tomorrow';
  if (days <= 30)  return `${days} days left`;
  if (days <= 180) return '~6 months left';
  return '1+ year left';
};

// Returns full styling config for a card based on days left
export const getExpiryStyle = (days) => {
  if (days < 0) return {
    cardBg: '#F0F0F0', border: '#BBBBBB', badgeBg: '#E0E0E0',
    badgeText: '#555555', icon: 'close-circle-outline', showIcon: true,
  };
  if (days <= 1) return {
    cardBg: '#FFF5F5', border: '#FF3B30', badgeBg: '#FFEBEE',
    badgeText: '#D32F2F', icon: 'alert-circle-outline', showIcon: true,
  };
  if (days <= 3) return {
    cardBg: '#FFFBF5', border: '#FF9500', badgeBg: '#FFF3E0',
    badgeText: '#E65100', icon: 'warning-outline', showIcon: true,
  };
  if (days <= 7) return {
    cardBg: '#FFFFFF', border: 'transparent', badgeBg: '#FFF0E8',
    badgeText: '#F26419', icon: 'time-outline', showIcon: false,
  };
  return {
    cardBg: '#FFFFFF', border: 'transparent', badgeBg: '#F0F0F0',
    badgeText: '#999999', icon: null, showIcon: false,
  };
};