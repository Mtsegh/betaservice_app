import LegalDocument, { type LegalSectionData } from "@/components/layout/LegalDocument";
import { siteConfig } from "@/lib/siteConfig";

const SECTIONS: LegalSectionData[] = [
    {
        id: "overview",
        title: "Overview",
        body: (
            <p>
                Betaservice is a marketplace that helps customers find local service providers. To run that service we
                collect a limited amount of information about the people who use it. This policy explains what we
                collect, why we collect it, and the choices you have.
            </p>
        ),
    },
    {
        id: "information-you-give-us",
        title: "Information you give us",
        body: (
            <>
                <p>When you create an account we collect your email address, first name, last name, and password.</p>
                <p>
                    When you complete your profile we may collect your account type (customer or provider), profile
                    photo, and location details such as state, LGA, and town.
                </p>
                <p>
                    If you use a provider account, we also collect the services you offer, your availability, and the
                    contact details you choose to publish, such as your phone number, email address, or WhatsApp number.
                    These details are shown on your public provider profile.
                </p>
                <p>When you write a review, we store the review content and the provider it relates to.</p>
            </>
        ),
    },
    {
        id: "information-collected-automatically",
        title: "Information collected automatically",
        body: (
            <p>
                Like most web applications, our servers may record basic technical information such as the time of a
                request and the browser you use. We use this to keep the service secure, reliable, and working
                correctly.
            </p>
        ),
    },
    {
        id: "how-we-use-your-information",
        title: "How we use your information",
        body: (
            <ul className="list-disc space-y-1 pl-5">
                <li>To create and secure your account and keep you signed in.</li>
                <li>To show your profile and, for providers, your public listing to customers.</li>
                <li>To display reviews on the provider profile they describe.</li>
                <li>To respond to support requests and investigate problems.</li>
                <li>To keep the marketplace safe and prevent misuse.</li>
            </ul>
        ),
    },
    {
        id: "cookies-and-authentication",
        title: "Cookies and authentication",
        body: (
            <p>
                We use cookies to keep you signed in. Authentication uses HttpOnly cookies, which JavaScript on the page
                cannot read, along with a CSRF cookie that protects form submissions. The Cookie Policy explains each
                cookie in detail.
            </p>
        ),
    },
    {
        id: "sharing-your-information",
        title: "Sharing your information",
        body: (
            <>
                <p>
                    We do not sell personal data. Information is shared only where it is needed to operate the service,
                    for example with providers that host and run the platform, or where the law requires it.
                </p>
                <p>
                    Contact details that a provider chooses to publish are visible to anyone who opens their provider
                    profile. Customers should keep that in mind when deciding what to share.
                </p>
            </>
        ),
    },
    {
        id: "keeping-your-information",
        title: "Keeping your information",
        body: (
            <p>
                We keep account information for as long as your account is active, and for a reasonable period
                afterwards where we need it to meet legal, security, or record-keeping obligations. When information is
                no longer needed, we remove it.
            </p>
        ),
    },
    {
        id: "your-choices-and-rights",
        title: "Your choices and rights",
        body: (
            <p>
                You can review and update your profile details at any time from your account. You can also ask us to
                correct or delete your personal information, or to explain what we hold about you, by contacting
                support. Some records may need to be kept where the law requires it.
            </p>
        ),
    },
    {
        id: "security",
        title: "Security",
        body: (
            <p>
                We take reasonable steps to protect your information, including hashed passwords and cookie-based
                authentication. No online service can promise perfect security, so please use a strong, unique password
                and keep your account details private.
            </p>
        ),
    },
    {
        id: "children",
        title: "Children",
        body: (
            <p>
                Betaservice is not intended for children. If you believe a child has created an account, contact us so
                we can review and remove it.
            </p>
        ),
    },
    {
        id: "changes",
        title: "Changes to this policy",
        body: (
            <p>
                We may update this policy as the service changes. The date at the top of the page shows when it was
                last revised. Significant changes will be communicated through the service.
            </p>
        ),
    },
    {
        id: "contact",
        title: "Contact us",
        body: (
            <p>
                Questions about this policy can be sent to{" "}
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

export default function PrivacyPolicyPage() {
    return (
        <LegalDocument
            title="Privacy Policy"
            description="How Betaservice collects, uses, and protects the information you share with us."
            draftNotice="This policy is draft text written for the current MVP and needs review by a qualified legal professional before launch."
            sections={SECTIONS}
        />
    );
}
