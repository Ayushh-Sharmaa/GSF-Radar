export interface CountryPhoneRule {
  iso: string;
  name: string;
  dialCode: string;
  minDigits: number;
  maxDigits: number;
}

export const COUNTRY_PHONE_RULES: CountryPhoneRule[] = [
  { iso: "IN", name: "India", dialCode: "+91", minDigits: 10, maxDigits: 10 },
  { iso: "US", name: "United States", dialCode: "+1", minDigits: 10, maxDigits: 10 },
  { iso: "CA", name: "Canada", dialCode: "+1", minDigits: 10, maxDigits: 10 },
  { iso: "GB", name: "United Kingdom", dialCode: "+44", minDigits: 10, maxDigits: 10 },
  { iso: "AE", name: "United Arab Emirates", dialCode: "+971", minDigits: 9, maxDigits: 9 },
  { iso: "SG", name: "Singapore", dialCode: "+65", minDigits: 8, maxDigits: 8 },
  { iso: "AU", name: "Australia", dialCode: "+61", minDigits: 9, maxDigits: 9 },
  { iso: "DE", name: "Germany", dialCode: "+49", minDigits: 10, maxDigits: 11 },
  { iso: "FR", name: "France", dialCode: "+33", minDigits: 9, maxDigits: 9 },
  { iso: "JP", name: "Japan", dialCode: "+81", minDigits: 10, maxDigits: 10 },
  { iso: "KR", name: "South Korea", dialCode: "+82", minDigits: 9, maxDigits: 10 },
  { iso: "NL", name: "Netherlands", dialCode: "+31", minDigits: 9, maxDigits: 9 },
  { iso: "CH", name: "Switzerland", dialCode: "+41", minDigits: 9, maxDigits: 9 },
  { iso: "SE", name: "Sweden", dialCode: "+46", minDigits: 7, maxDigits: 13 },
  { iso: "IE", name: "Ireland", dialCode: "+353", minDigits: 9, maxDigits: 9 },
  { iso: "ES", name: "Spain", dialCode: "+34", minDigits: 9, maxDigits: 9 },
  { iso: "IT", name: "Italy", dialCode: "+39", minDigits: 9, maxDigits: 10 },
  { iso: "PL", name: "Poland", dialCode: "+48", minDigits: 9, maxDigits: 9 },
  { iso: "SA", name: "Saudi Arabia", dialCode: "+966", minDigits: 9, maxDigits: 9 },
  { iso: "QA", name: "Qatar", dialCode: "+974", minDigits: 8, maxDigits: 8 },
  { iso: "NP", name: "Nepal", dialCode: "+977", minDigits: 10, maxDigits: 10 },
  { iso: "BD", name: "Bangladesh", dialCode: "+880", minDigits: 10, maxDigits: 10 },
  { iso: "LK", name: "Sri Lanka", dialCode: "+94", minDigits: 9, maxDigits: 9 },
  { iso: "PK", name: "Pakistan", dialCode: "+92", minDigits: 10, maxDigits: 10 },
  { iso: "ID", name: "Indonesia", dialCode: "+62", minDigits: 9, maxDigits: 12 },
  { iso: "MY", name: "Malaysia", dialCode: "+60", minDigits: 9, maxDigits: 10 },
  { iso: "PH", name: "Philippines", dialCode: "+63", minDigits: 10, maxDigits: 10 },
  { iso: "TH", name: "Thailand", dialCode: "+66", minDigits: 9, maxDigits: 9 },
  { iso: "VN", name: "Vietnam", dialCode: "+84", minDigits: 9, maxDigits: 10 },
  { iso: "NZ", name: "New Zealand", dialCode: "+64", minDigits: 8, maxDigits: 10 },
  { iso: "BR", name: "Brazil", dialCode: "+55", minDigits: 10, maxDigits: 11 },
  { iso: "MX", name: "Mexico", dialCode: "+52", minDigits: 10, maxDigits: 10 },
  { iso: "AR", name: "Argentina", dialCode: "+54", minDigits: 10, maxDigits: 10 },
  { iso: "NG", name: "Nigeria", dialCode: "+234", minDigits: 10, maxDigits: 10 },
  { iso: "KE", name: "Kenya", dialCode: "+254", minDigits: 9, maxDigits: 9 },
  { iso: "ZA", name: "South Africa", dialCode: "+27", minDigits: 9, maxDigits: 9 },
  { iso: "EG", name: "Egypt", dialCode: "+20", minDigits: 10, maxDigits: 10 },
  { iso: "TR", name: "Turkey", dialCode: "+90", minDigits: 10, maxDigits: 10 },
  { iso: "IL", name: "Israel", dialCode: "+972", minDigits: 9, maxDigits: 9 },
  { iso: "OTHER", name: "Other Country (+Code)", dialCode: "+", minDigits: 6, maxDigits: 15 },
];

export function findCountryPhoneRule(countryIso?: string): CountryPhoneRule {
  return (
    COUNTRY_PHONE_RULES.find((c) => c.iso === countryIso) ||
    COUNTRY_PHONE_RULES[0]
  );
}

export function validatePhoneForCountry(
  rawLocalOrFull: string,
  countryIso?: string
): { valid: boolean; formatted: string; error?: string } {
  const rule = findCountryPhoneRule(countryIso);
  const trimmed = rawLocalOrFull.trim();

  if (rule.iso === "OTHER") {
    const cleaned = trimmed.replace(/[\s\-()]/g, "");
    const digitsOnly = cleaned.replace(/^\+/, "");
    if (!/^\d+$/.test(digitsOnly) || digitsOnly.length < rule.minDigits || digitsOnly.length > rule.maxDigits) {
      return {
        valid: false,
        formatted: trimmed,
        error: `Enter a valid international number with country code (${rule.minDigits}–${rule.maxDigits} digits).`,
      };
    }
    const normalized = cleaned.startsWith("+") ? cleaned : `+${digitsOnly}`;
    return { valid: true, formatted: normalized };
  }

  let digits = trimmed.replace(/\D/g, "");
  const dialDigits = rule.dialCode.replace(/\D/g, "");

  // If full string with country code was passed (e.g. from API payload "+91 9876543210"), strip leading dial code
  if (trimmed.startsWith("+") && digits.startsWith(dialDigits) && digits.length > rule.maxDigits) {
    digits = digits.slice(dialDigits.length);
  }

  if (digits.length < rule.minDigits || digits.length > rule.maxDigits) {
    const expected =
      rule.minDigits === rule.maxDigits
        ? `${rule.minDigits} digits`
        : `${rule.minDigits}–${rule.maxDigits} digits`;
    return {
      valid: false,
      formatted: `${rule.dialCode} ${digits}`,
      error: `${rule.name} (${rule.dialCode}) requires ${expected}.`,
    };
  }

  return {
    valid: true,
    formatted: `${rule.dialCode} ${digits}`,
  };
}
