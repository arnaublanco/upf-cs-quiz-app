import { useTheme } from '../context/ThemeContext';
import { institution } from '../lib/institution';

interface InstitutionLogoProps {
  className?: string;
}

export function InstitutionLogo({ className = '' }: InstitutionLogoProps) {
  const { theme } = useTheme();
  const src = theme === 'dark' && institution.logoOnDark ? institution.logoOnDark : institution.logo;

  if (!src) {
    return (
      <p className={`text-xs font-semibold quiz-accent sm:text-sm ${className}`}>{institution.name}</p>
    );
  }

  return (
    <img
      src={src}
      alt={institution.name}
      className={className || 'h-16 w-auto max-w-[min(100%,20rem)] object-contain'}
    />
  );
}
