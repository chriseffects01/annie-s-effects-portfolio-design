export const WHATSAPP_CONTACT_MESSAGE =
  "Hello Annie! I came across your portfolio and I'm interested in working with you. I'd love to discuss a potential project or collaboration. Please let me know when you're available. Thank you!";

export function createEmailContactHref(email: string) {
  return `mailto:${email}?subject=${encodeURIComponent("Project inquiry for Annie")}`;
}

export function createWhatsAppContactHref(phoneNumber: string) {
  const digits = phoneNumber.replace(/\D/g, "");
  if (!/^[1-9]\d{6,14}$/.test(digits)) return null;

  return `https://wa.me/${digits}?text=${encodeURIComponent(WHATSAPP_CONTACT_MESSAGE)}`;
}
