import { Mail, MessageCircle, Phone } from "lucide-react";
import type { PublicProviderDetail } from "../types/provider.types";

interface ContactCardProps {
    provider: PublicProviderDetail;
}

function toWhatsAppNumber(phoneNumber: string): string {
    return phoneNumber.replace(/\D/g, "");
}

/**
 * One orange action per profile. WhatsApp wins when a phone number exists
 * because it is the channel most customers actually use, otherwise email.
 *
 * Contact details are shown for every provider on the profile page. They
 * never appear in search results.
 */
export default function ContactCard({ provider }: ContactCardProps) {
    const hasEmail = Boolean(provider.email);
    const hasPhone = Boolean(provider.phone_number);
    const whatsappHref = provider.phone_number ? `https://wa.me/${toWhatsAppNumber(provider.phone_number)}` : null;

    return (
        <section className="border-t border-base-300 pt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">Contact</h2>
            <p className="mt-3 text-sm leading-6 text-base-content/70">
                Reach out directly to arrange your service.
            </p>

            {!provider.is_available ? (
                <p className="mt-4 border-l-2 border-warning py-1 pl-4 text-sm leading-6 text-base-content/75">
                    <span className="font-semibold">Not accepting enquiries right now.</span> You can still reach
                    out, though a response is not guaranteed.
                </p>
            ) : null}

            <div className="mt-5 flex flex-col gap-2">
                {whatsappHref ? (
                    <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-lg w-full"
                    >
                        <MessageCircle className="size-4" aria-hidden="true" />
                        Message on WhatsApp
                    </a>
                ) : hasEmail ? (
                    <a href={`mailto:${provider.email}`} className="btn btn-secondary btn-lg w-full">
                        <Mail className="size-4" aria-hidden="true" />
                        Email provider
                    </a>
                ) : null}

                {hasPhone ? (
                    <a href={`tel:${provider.phone_number}`} className="btn btn-outline btn-lg w-full">
                        <Phone className="size-4" aria-hidden="true" />
                        Call {provider.phone_number}
                    </a>
                ) : null}

                {whatsappHref && hasEmail ? (
                    <a href={`mailto:${provider.email}`} className="btn btn-outline btn-lg w-full">
                        <Mail className="size-4" aria-hidden="true" />
                        Email provider
                    </a>
                ) : null}
            </div>

            {!hasEmail && !hasPhone ? (
                <p className="mt-4 text-sm text-base-content/60">
                    This provider has not added contact details yet.
                </p>
            ) : (
                <p className="mt-4 text-xs leading-5 text-base-content/45">
                    Contact details are shared by the provider for customer enquiries.
                </p>
            )}
        </section>
    );
}
