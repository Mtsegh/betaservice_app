import LegalDocument, { type LegalSectionData } from "@/components/layout/LegalDocument";
import { siteConfig } from "@/lib/siteConfig";

const COOKIES = [
    {
        name: "access",
        purpose:
            "Keeps you signed in by carrying your short-lived access token. It is HttpOnly, so page scripts cannot read it.",
        type: "Strictly necessary",
    },
    {
        name: "refresh",
        purpose: "Lets the app renew your access token without asking you to sign in again. It is also HttpOnly.",
        type: "Strictly necessary",
    },
    {
        name: "csrftoken",
        purpose:
            "Protects form submissions from cross-site request forgery. The app sends its value back with state-changing requests.",
        type: "Strictly necessary",
    },
];

const SECTIONS: LegalSectionData[] = [
    {
        id: "what-cookies-are",
        title: "What cookies are",
        body: (
            <p>
                Cookies are small pieces of data that a website stores in your browser. Betaservice uses them for the
                parts of the service that need to remember who you are between page loads.
            </p>
        ),
    },
    {
        id: "cookies-we-use",
        title: "Cookies we use",
        body: (
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <caption className="sr-only">Cookies set by Betaservice</caption>
                    <thead>
                        <tr className="border-b border-base-300 text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45">
                            <th scope="col" className="py-3 pr-4">
                                Cookie
                            </th>
                            <th scope="col" className="py-3 pr-4">
                                Purpose
                            </th>
                            <th scope="col" className="py-3">
                                Category
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-base-300">
                        {COOKIES.map((cookie) => (
                            <tr key={cookie.name}>
                                <th scope="row" className="py-4 pr-4 align-top font-mono text-xs font-normal">
                                    {cookie.name}
                                </th>
                                <td className="py-4 pr-4 align-top leading-6">{cookie.purpose}</td>
                                <td className="whitespace-nowrap py-4 align-top leading-6">{cookie.type}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        ),
    },
    {
        id: "what-we-do-not-use",
        title: "What we do not use",
        body: (
            <p>
                The current version of Betaservice does not set advertising cookies or third-party analytics cookies.
                If that changes, this policy will be updated before those cookies are introduced.
            </p>
        ),
    },
    {
        id: "managing-cookies",
        title: "Managing cookies",
        body: (
            <p>
                You can block or delete cookies in your browser settings. Because the cookies above are needed to keep
                you signed in and to protect forms, blocking them may stop you from logging in or using your account.
                Clearing cookies signs you out.
            </p>
        ),
    },
    {
        id: "changes",
        title: "Changes to this policy",
        body: (
            <p>
                If our use of cookies changes, we will update this page and revise the date at the top. Significant
                changes will be communicated through the service.
            </p>
        ),
    },
    {
        id: "contact",
        title: "Contact us",
        body: (
            <p>
                Questions about cookies can be sent to{" "}
                <a
                    href={`mailto:${siteConfig.supportEmail}`}
                    className="font-medium text-primary underline underline-offset-4 hover:text-accent"
                >
                    {siteConfig.supportEmail}
                </a>
                .
            </p>
        ),
    },
];

export default function CookiePolicyPage() {
    return (
        <LegalDocument
            title="Cookie Policy"
            description="Which cookies Betaservice uses, what they do, and how you can control them."
            draftNotice="This policy is draft text written for the current MVP and needs review by a qualified legal professional before launch."
            sections={SECTIONS}
        />
    );
}
