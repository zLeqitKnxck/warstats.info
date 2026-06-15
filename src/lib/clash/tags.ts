const allowed = /^[0289CGJLPQRUVY]+$/i;

export function normalizeTag(input: string) {
  const cleaned = decodeURIComponent(input)
    .trim()
    .replace(/^#/, "")
    .replace(/\s+/g, "")
    .toUpperCase();

  return cleaned;
}

export function displayTag(input: string) {
  const tag = normalizeTag(input);
  return tag ? `#${tag}` : "";
}

export function validateTag(input: string) {
  const tag = normalizeTag(input);
  return tag.length >= 3 && allowed.test(tag);
}

export function encodeTagForApi(input: string) {
  const tag = normalizeTag(input);
  return encodeURIComponent(`#${tag}`);
}

export function encodeTagForRoute(input: string) {
  return normalizeTag(input);
}
