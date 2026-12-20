import institutionData from '../data/institution.json';

interface InstitutionFile {
  name: string;
  shortName?: string;
  /** Path under the deployed site, or an absolute URL. Example: "brand/logo.png". */
  logo?: string;
  /** Optional second file, used when the theme is dark. */
  logoOnDark?: string;
}

function assetUrl(path: string | undefined): string | undefined {
  if (!path) {
    return undefined;
  }
  if (/^(https?:|data:)/.test(path)) {
    return path;
  }
  const base = import.meta.env.BASE_URL;
  return `${base}${path.replace(/^\//, '')}`;
}

const raw = institutionData as InstitutionFile;

export const institution = {
  name: raw.name,
  shortName: raw.shortName,
  logo: assetUrl(raw.logo),
  logoOnDark: assetUrl(raw.logoOnDark),
};

export function institutionTitle(): string {
  return `${institution.shortName || institution.name} — Quiz`;
}
