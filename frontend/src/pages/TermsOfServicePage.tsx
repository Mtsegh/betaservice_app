import LegalDocument, { type LegalSectionData } from "@/components/layout/LegalDocument";
import { siteConfig } from "@/lib/siteConfig";

const SECTIONS: LegalSectionData[] = [
    {
        id: "accepting-these-terms",
        title: "Accepting these terms",
        body: (
            <p>
                By using Betaservice you agree to these terms. If you do not agree with them, please do not use the
                service. You must be able to enter into a binding agreement in the country where you use Betaservice.
            </p>
        ),
    },
    {
        id: "your-account",
        title: "Your account",
        body: (
            <>
                <p>
                    You are responsible for the information on your account and for keeping your password private. Use
                    a valid email address that you control, and tell us promptly if you believe someone else has access
                    to your account.
                </p>
                <p>Account details must be accurate. Impersonating another person or business is not allowed.</p>
            </>
        ),
    },
    {
        id: "using-betaservice",
        title: "Using Betaservice",
        body: (
            <>
                <p>You agree not to:</p>
                <ul className="list-disc space-y-1 pl-5">
                    <li>Post false, misleading, or unlawful content.</li>
                    <li>Harass, threaten, or discriminate against other users.</li>
                    <li>Use the service to send spam or to scrape data at scale.</li>
                    <li>Attempt to break, overload, or gain unauthorised access to the service.</li>
                </ul>
                <p>We may remove content or suspend accounts that break these rules.</p>
            </>
        ),
    },
    {
        id: "provider-listings",
        title: "Provider listings",
        body: (
            <>
                <p>
                    Providers are responsible for the accuracy of their listing, including services offered, service
                    area, availability, and contact details. Verification status on a profile is a signal that
                    information has been reviewed. It is not a guarantee of quality, safety, or the outcome of any job.
                </p>
                <p>
                    Customers should confirm the details that matter to them, such as experience, price, and timing,
                    before agreeing to any work.
                </p>
            </>
        ),
    },
    {
        id: "reviews",
        title: "Reviews",
        body: (
            <p>
                Reviews should reflect a genuine experience with the provider. Reviews that are abusive, contain
                personal information about someone else, or are written to manipulate a provider's reputation may be
                removed.
            </p>
        ),
    },
    {
        id: "agreements-between-users",
        title: "Contact and agreements between users",
        body: (
            <p>
                Betaservice helps customers and providers find each other. Any agreement for work, including price,
                scope, timing, and quality, is between the customer and the provider. We are not a party to that
                agreement.
            </p>
        ),
    },
    {
        id: "payments",
        title: "Payments",
        body: (
            <p>
                The current version of Betaservice does not process payments between customers and providers. Any
                payment arrangement is made directly between the two parties.
            </p>
        ),
    },
    {
        id: "availability-of-the-service",
        title: "Availability of the service",
        body: (
            <p>
                We work to keep Betaservice available and accurate, but the service is provided as is. We may change,
                pause, or withdraw features, and we do not promise that the service will always be uninterrupted or
                error free.
            </p>
        ),
    },
    {
        id: "limitation-of-liability",
        title: "Limitation of liability",
        body: (
            <p>
                To the extent permitted by law, Betaservice is not liable for indirect or consequential losses arising
                from your use of the service, from work arranged with a provider, or from content posted by other
                users. Nothing in these terms removes rights you have under applicable law.
            </p>
        ),
    },
    {
        id: "ending-your-access",
        title: "Ending your access",
        body: (
            <p>
                You can stop using the service at any time. We may suspend or close an account that breaks these terms
                or that puts other users at risk.
            </p>
        ),
    },
    {
        id: "governing-law",
        title: "Governing law",
        body: (
            <p>
                These terms are governed by the laws of the Federal Republic of Nigeria, and disputes are subject to
                the courts of Nigeria.
            </p>
        ),
    },
    {
        id: "changes",
        title: "Changes to these terms",
        body: (
            <p>
                We may update these terms as the service changes. The date at the top of the page shows the latest
                revision. Continuing to use Betaservice after a change means you accept the updated terms.
            </p>
        ),
    },
    {
        id: "contact",
        title: "Contact us",
        body: (
            <p>
                Questions about these terms can be sent to{" "}
                <a
                    href={`mailto:${siteConfig.supportEmail}`}
                    className="font-medium text-primary-text underline underline-offset-4 hover:text-accent"
                >
                    {siteConfig.supportEmail}
                </a>
                .
            </p>
        ),
    },
];

export default function TermsOfServicePage() {
    return (
        <LegalDocument
            title="Terms of Service"
            description="The rules for using Betaservice as a customer or as a service provider."
            draftNotice="These terms are draft text written for the current MVP and need review by a qualified legal professional before launch."
            sections={SECTIONS}
        />
    );
}
