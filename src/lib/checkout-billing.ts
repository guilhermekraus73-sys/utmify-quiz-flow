// ISO 3166-1 regions; names are localized without a browser-only dependency.
const countryCodes = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ");
const names = new Intl.DisplayNames(["es"], { type: "region" });
export const billingCountries = countryCodes.map((code) => [code, names.of(code) || code] as [string, string]).sort((a, b) => a[1].localeCompare(b[1], "es"));
const noPostalCode = new Set(["AE", "AG", "AO", "AW", "BF", "BI", "BJ", "BO", "BS", "BW", "BZ", "CD", "CF", "CG", "CI", "CK", "CM", "CW", "DJ", "DM", "ER", "FJ", "GD", "GH", "GM", "GN", "GQ", "GY", "HK", "IE", "JM", "KE", "KI", "KM", "KN", "LC", "ML", "MO", "MR", "MS", "MW", "NR", "NU", "QA", "RW", "SB", "SC", "SL", "SO", "SR", "ST", "SX", "SY", "TD", "TG", "TK", "TL", "TO", "TT", "TV", "TZ", "UG", "VU", "YE", "ZW"]);
export const postalCodeRequired = (country: string) => !noPostalCode.has(country);
export const regionRequired = (country: string) => ["US", "CA", "BR", "MX", "AU"].includes(country);

export type BillingForm = { country: string; firstName: string; lastName: string; address1: string; address2: string; city: string; state: string; zip: string; phone: string };
export function validateBilling(values: BillingForm): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!countryCodes.includes(values.country)) errors["country"] = "Selecciona tu país";
  for (const [key, message] of [["firstName", "Ingresa tu nombre"], ["lastName", "Ingresa tus apellidos"], ["address1", "Ingresa tu dirección"], ["city", "Ingresa tu ciudad"]] as const) {
    if (!values[key].trim()) errors[key] = message;
  }
  if (regionRequired(values.country) && !values.state.trim()) errors["state"] = "Ingresa tu estado o provincia";
  if (postalCodeRequired(values.country) && !values.zip.trim()) errors["zip"] = "Ingresa tu código postal";
  return errors;
}
export function billingAddress(values: BillingForm) {
  return { line1: values.address1.trim(), line2: values.address2.trim() || undefined, city: values.city.trim(), state: values.state.trim() || undefined, postal_code: values.zip.trim() || undefined, country: values.country };
}