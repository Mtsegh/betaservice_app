# Service Marketplace --- Design Logic & Product Rules

> **Purpose of this document:** This is the product and UI source of
> truth for the MVP. It explains what the app is meant to do, how users
> move through it, how providers are discovered, and which design rules
> should remain consistent across pages and components.

------------------------------------------------------------------------

## 1. Product Vision

The app helps customers find suitable local service providers, such as
plumbers, electricians, builders, repairers, and other skilled
professionals.

The MVP should make one job feel easy:

**A customer chooses a service and location, compares relevant
providers, and contacts or proceeds with a suitable provider.**

Build the provider-discovery experience first. Do not make a complicated
booking, order-management, or payment system a requirement for the first
version.

### Product principles

1.  **Search first:** Help customers find the right provider quickly.
2.  **Trust matters:** Make verification status, ratings, reviews, and
    provider information easy to understand.
3.  **Availability must be explicit:** A provider's willingness to
    receive requests is different from whether they were recently
    active.
4.  **Location is important:** Results should be relevant to the
    customer's chosen location.
5.  **Simple before clever:** Prefer clear flows and understandable
    labels over unnecessary features.
6.  **Mobile-first, responsive everywhere:** Customers may use the app
    on a phone, while desktop layouts should make good use of the
    available space.
7.  **Honest status:** Never display a provider as verified, available,
    highly rated, or nearby unless the data supports that claim.

------------------------------------------------------------------------

## 2. Main User Types

### 2.1 Customer (client)

A customer should be able to:

-   Discover services and search for providers.
-   Enter or choose a service and location.
-   Review provider profiles, services, location, verification status,
    ratings, and reviews.
-   Identify providers who have marked themselves available.
-   Choose a provider and use the contact or next-step action supported
    by the current MVP.
-   Manage their account and view relevant activity where those features
    exist.

**Customer's main question:** "Who can do this job in my area, and who
can I trust?"

### 2.2 Service provider

A provider should be able to:

-   Create and maintain a provider profile.
-   List the services they offer.
-   Set their service location.
-   Manage their availability.
-   See their verification status.
-   Build trust through accurate profile information, ratings, and
    reviews.
-   Manage their provider dashboard and profile.

**Provider's main question:** "Can customers find me, understand what I
offer, and decide whether to contact me?"

### 2.3 Administrator

Administrative capabilities may be added as needed to review provider
verification, handle reports, and maintain marketplace quality. Do not
build a large administration system before the core search experience
works.

------------------------------------------------------------------------

## 3. MVP Scope and Boundaries

### In scope

-   Authentication and account roles.
-   Customer and provider profile flows.
-   Provider service listings.
-   Provider location information.
-   Explicit provider availability toggle.
-   Provider verification status.
-   Search by service and location.
-   Provider result cards and provider detail pages.
-   Ratings and reviews, when supported by valid data.
-   Basic customer and provider dashboards.
-   Responsive layouts and useful loading, empty, and error states.

### Not required for the first MVP

-   Complex order lifecycle and dispatching.
-   Real-time provider tracking.
-   Automatic payment collection, escrow, or split payments.
-   Complex subscriptions or commissions.
-   Deep integrations with external business systems.
-   Sophisticated recommendation or machine-learning ranking.

These can be considered later, after users can reliably find relevant
providers.

------------------------------------------------------------------------

## 4. Core Provider Data Model

A provider's public listing should be based on clear, separately
maintained pieces of information.

  -----------------------------------------------------------------------
  Field / concept         Meaning                 Design rule
  ----------------------- ----------------------- -----------------------
  Services                The work the provider   Only match services the
                          offers                  provider actually
                                                  lists.

  Location                The provider's service  Use it to filter or
                          area or base location   explain location
                                                  relevance.

  Verified status         Whether the platform    Show the status
                          has completed its       accurately; do not
                          verification process    imply that every
                                                  listing is verified.

  Availability            Whether the provider is Controlled by an
  (`is_available`)        currently willing to    explicit provider
                          receive job enquiries   setting.
                          or requests             

  Last seen (`last_seen`) The last time the       Use as a recency signal
                          provider interacted     only; it must not
                          with the app            replace availability.

  Rating and reviews      Feedback recorded on    Display only when data
                          the platform            exists; explain the
                                                  review count where
                                                  possible.

  Sponsored status        Whether the listing has Label sponsored
                          a paid or otherwise     placement clearly and
                          authorised sponsored    keep it distinct from
                          placement               organic relevance.
  -----------------------------------------------------------------------

### Critical distinction: availability vs. activity

`is_available` and `last_seen` answer different questions:

-   **Availability:** "Has this provider said they are willing to
    receive enquiries?"
-   **Last seen:** "When did this provider last use the app?"

A provider may be recently active but unavailable. A provider may also
be available even if they have not opened the app very recently.

**Rule:** Do not automatically set `is_available = true` just because
`last_seen` is recent. Do not silently treat a provider as unavailable
only because `last_seen` is old, unless a separate, clearly defined
stale-status policy is introduced later.

The availability toggle should have clear labels, such as **Available
for enquiries** and **Not accepting enquiries**.

------------------------------------------------------------------------

## 5. Customer Search Logic

### Search inputs

At minimum, the customer should be able to provide:

1.  **Service** --- for example, Plumber.
2.  **Location** --- for example, Benin City.

Do not require customers to understand technical filters such as
latitude, longitude, or radius.

### Recommended result pipeline

Apply the following logic in a predictable order:

1.  **Validate the search:** Confirm that a service and usable location
    have been provided.
2.  **Match the service:** Find providers who offer the requested
    service.
3.  **Apply location relevance:** Filter or rank providers according to
    the selected location and the location data available.
4.  **Apply marketplace eligibility rules:** Follow the MVP's defined
    policy for verified and unverified providers. If the product
    requires verified providers only, filter to verified providers;
    otherwise, show verification status clearly and make the policy
    explicit.
5.  **Apply availability preference:** Prefer providers who have marked
    themselves available. If unavailable providers are excluded
    entirely, communicate that policy and offer a way to broaden results
    when practical.
6.  **Rank the eligible results:** Use transparent, consistent ranking
    rules.
7.  **Return useful states:** Show results, an empty state, loading
    feedback, or a recoverable error.

### Important filtering rule

Filtering and ranking are not the same:

-   **Filtering** decides which providers are eligible to appear.
-   **Ranking** decides the order of eligible providers.

Do not use a ranking preference as if it were a strict filter. For
example, "available providers appear first" is different from
"unavailable providers never appear."

### Location rules

-   Search should use the location the customer selected or entered.
-   When coordinates are available and reliable, distance can be used to
    filter or rank providers.
-   When only a town or city is available, use the supported geographic
    data rather than pretending to know an exact distance.
-   Do not display an exact distance unless it can be calculated from
    suitable location data.
-   If no local results are found, explain that clearly and offer a
    sensible next step, such as changing the location or broadening the
    search.

------------------------------------------------------------------------

## 6. Provider Ranking Rules

The initial ranking should be understandable and maintainable. Avoid
building an opaque scoring system for the MVP.

### Suggested ranking order

1.  **Relevance to the requested service and location** --- this is
    foundational.
2.  **Sponsored placement** --- sponsored listings may receive a
    placement advantage, but must be visibly labelled **Sponsored**.
3.  **Availability** --- prefer providers who have said they are
    available to receive enquiries.
4.  **Trust signals** --- verification status, rating, and review count
    can help customers compare providers.
5.  **Distance or location precision** --- use only when reliable
    location data exists.
6.  **Recency (`last_seen`)** --- at most a secondary signal; never
    treat it as proof of availability or quality.

The exact ordering among availability, verification, rating, and
distance should be kept consistent with the product's chosen eligibility
policy. The key requirement is that service and location relevance
remain central, paid placement is disclosed, and the rules do not
mislead users.

### Ranking safeguards

-   Never fabricate ratings, review counts, verification badges, or
    distances.
-   Do not treat a provider with no reviews as having a zero-star
    rating; show "No reviews yet."
-   Do not let sponsorship imply verification or superior quality.
-   Do not use `last_seen` as a substitute for a provider's availability
    setting.
-   Keep ranking logic on the backend so that results remain consistent
    across clients.

------------------------------------------------------------------------

## 7. Visual Design System

The app's established colour direction is **orange, green, and white**.
Use these as a consistent system, not as unrelated decorative colours.

### Colour roles

-   **Orange --- primary action and attention:** Use for the main call
    to action, key interactive emphasis, and selected highlights.
-   **Green --- positive status and trust cues:** Use for
    available/success states and other positive indicators where
    appropriate.
-   **White --- clean surfaces and breathing room:** Use for page
    backgrounds, cards, and form surfaces where it improves readability.
-   **Neutral colours --- structure and text:** Use dark neutral text
    for readability, muted neutrals for supporting text, and subtle
    borders for separation.
-   **Error colours --- errors only:** Use a clear error treatment for
    validation and failed actions. Do not use the positive green
    treatment for errors.

### Colour rules

1.  Use the same colour for the same meaning throughout the app.
2.  Primary buttons should look consistent across pages.
3.  Do not use green to mean "available" in one place and "unavailable"
    somewhere else.
4.  Never rely on colour alone to communicate a status; include text or
    an accessible icon.
5.  Maintain readable contrast for text, controls, badges, and focus
    indicators.
6.  Keep decorative gradients and strong colour blocks limited so that
    the interface remains easy to scan.
7.  Store theme values centrally (for example, in the Tailwind or
    daisyUI theme configuration) instead of scattering raw colour values
    throughout components.

> Exact hex values belong in the app's theme configuration. This
> document defines the semantic roles so the same role can be updated
> centrally without redesigning every page.

------------------------------------------------------------------------

## 8. Layout and Component Rules

### General layout

-   Design mobile-first, then enhance the layout for tablet and desktop.
-   Use a consistent content width and spacing scale.
-   Keep the main action visually obvious on each screen.
-   Avoid overcrowding cards with every available field.
-   Put secondary information below the most decision-relevant
    information.
-   Use a consistent border radius, shadow level, and control height.
-   Keep navigation labels and actions consistent between pages.

### Provider result card

A provider card should make the main decision possible at a glance.
Prefer this information order:

1.  Provider name and profile image or fallback avatar.
2.  Main service or relevant services.
3.  Location or service area.
4.  Availability status, if shown.
5.  Verification status, if applicable.
6.  Rating and review count, if available.
7.  Clear action to view the profile or continue.

Do not put too many badges on one card. Prioritise what helps the
customer decide.

### Provider profile page

The profile should answer:

-   Who is this provider?
-   What services do they offer?
-   Which area do they serve?
-   Are they verified?
-   Are they accepting enquiries?
-   What do past customers say, if reviews exist?
-   What is the next step to contact or engage them?

Do not show private account information on a public profile. The
provider's email, phone, and WhatsApp are treated as contact details
meant for customers, so they belong on this page and never in search
results.

### Forms

-   Give every field a visible label.
-   Use placeholders as examples, not as the only labels.
-   Explain validation errors beside the relevant field.
-   Preserve valid user input when a submission fails.
-   Disable or show progress on a submit button while a request is being
    processed.
-   Clearly distinguish required and optional fields.
-   Make form controls usable on narrow mobile screens.

### Buttons and links

-   Use one primary action per major section when possible.
-   Use secondary styling for less important actions.
-   Use destructive styling only for actions that remove or irreversibly
    change data.
-   Provide visible keyboard focus and disabled states.
-   Do not make a decorative element look clickable if it is not
    interactive.

### Loading, empty, and error states

Every data-driven screen should handle:

-   **Loading:** Show an indicator or skeleton and avoid suggesting the
    result is already complete.
-   **Success:** Show the data or a clear success confirmation.
-   **Empty:** Explain what is missing and what the user can do next.
-   **Error:** Explain the problem in plain language and provide a retry
    path where possible.

A search with no results should not be a blank page.

------------------------------------------------------------------------

## 9. Navigation and Page Responsibilities

Keep each page focused on one main job.

### Public / customer-facing pages

-   **Landing page:** Explain the value of the marketplace and make
    service search easy to find.
-   **Search results:** Help customers compare relevant providers.
-   **Provider details:** Present the information needed to decide
    whether to contact the provider.
-   **Authentication pages:** Make signing up and logging in clear,
    simple, and responsive.

### Customer dashboard

Focus on customer-relevant activity, account details, and shortcuts back
to finding providers. Do not fill it with provider-management controls.

### Provider dashboard

Focus on profile completeness, listed services, service location,
verification status, availability control, reviews, and other
provider-relevant information. Make the availability toggle easy to find
and explain its meaning.

### Navigation rule

Navigation should reflect the user's role. Customers should not be shown
provider-only controls as if they were customer actions, and providers
should not have to navigate through customer-only flows to manage their
listing.

------------------------------------------------------------------------

## 10. Trust, Safety, and Data Integrity

-   Verification must reflect an actual platform process.
-   A verified badge must not be granted merely because a provider has
    filled in a profile.
-   Reviews should be linked to real review records and displayed
    consistently.
-   Do not expose private fields such as passwords, authentication
    tokens, or internal account data.
-   Validate user input on the backend even if the frontend also
    validates it.
-   Check permissions on the backend; hiding a button is not access
    control.
-   Do not allow one user to edit another user's profile or provider
    listing without an authorised role and permission.
-   Make sponsored placement recognisable and do not represent it as an
    organic recommendation.
-   Avoid promising that a provider is guaranteed to respond or complete
    a job.

------------------------------------------------------------------------

## 11. Frontend Engineering Rules

The current frontend direction is **Vite + React + TypeScript + Tailwind
CSS**.

1.  Build reusable components for repeated UI patterns, such as buttons,
    inputs, badges, provider cards, empty states, and loading states.
2.  Keep page components focused on page layout and composition.
3.  Keep API communication out of presentational components where
    practical; use dedicated API functions and hooks.
4.  Define shared TypeScript types for important data structures such as
    providers, services, search parameters, and API responses.
5.  Avoid using `any` when a real type can be defined.
6.  Keep repeated theme values and design tokens centralised.
7.  Reuse components, but do not create abstractions so generic that
    they become harder to understand than the original code.
8.  Make interactive elements accessible with semantic HTML, labels,
    keyboard support, and visible focus.
9.  Handle API loading, empty, and error states explicitly.
10. Keep environment-specific configuration, such as API base URLs, out
    of hard-coded component logic.

### Suggested component boundaries

-   `Button`
-   `Input` / `Select`
-   `StatusBadge`
-   `ProviderCard`
-   `ProviderList`
-   `SearchForm`
-   `RatingDisplay`
-   `LoadingState`
-   `EmptyState`
-   `ErrorState`
-   `PageContainer`

These are examples of reusable responsibilities, not a requirement to
create a separate component for every tiny element.

------------------------------------------------------------------------

## 12. Backend and Business-Logic Rules

The backend is the source of truth for permissions, filtering, and
ranking. With the current Django/DRF direction:

-   Keep validation and business rules on the server.
-   Use the configured custom user model consistently through
    `settings.AUTH_USER_MODEL` where applicable.
-   Enforce role and object-level permissions.
-   Validate that a provider owns the profile or listing they are trying
    to change.
-   Keep search filtering and ranking logic in a dedicated, testable
    place rather than duplicating it across endpoints.
-   Return predictable API response shapes and appropriate HTTP status
    codes.
-   Do not trust client-supplied ratings, verification status,
    sponsorship status, or ownership.
-   Treat location values as untrusted input and validate their range
    and format.
-   Avoid exposing internal implementation details in error messages.

### Important tests

At minimum, test that:

-   A provider appears for a service they offer and does not match an
    unrelated service.
-   Location filtering behaves as expected.
-   Availability and `last_seen` are handled as separate fields.
-   Sponsored listings are labelled in the returned data/UI.
-   A provider cannot edit another provider's listing.
-   Customers cannot access provider-only actions without permission.
-   Missing ratings display as "No reviews yet," not as a fabricated
    score.
-   Search returns a proper empty state when no provider matches.
-   Invalid search input and malformed location data are handled safely.

------------------------------------------------------------------------

## 13. Accessibility and Responsive Behaviour

-   Use semantic headings in a logical order.
-   Associate form labels with their inputs.
-   Ensure keyboard users can reach and operate interactive controls.
-   Use visible focus states.
-   Provide text labels for status badges and icons when meaning would
    otherwise be unclear.
-   Keep body text readable and avoid overly small supporting text.
-   Do not require hover to reveal essential information; touch devices
    do not have reliable hover.
-   Ensure cards, forms, and buttons fit narrow screens without
    horizontal overflow.
-   On wider screens, use space to improve scanning rather than simply
    stretching every component.

------------------------------------------------------------------------

## 14. Product Decisions That Must Stay Consistent

These are core rules. Changing them should be an intentional product
decision, not an accidental implementation detail.

1.  **The MVP prioritises finding providers.** Do not let advanced order
    or payment features block the search experience.
2.  **Service and location relevance are fundamental to search.**
3.  **Availability is an explicit provider-controlled state.**
4.  **`last_seen` is activity information, not availability.**
5.  **Verification, rating, review count, and distance must reflect real
    data.**
6.  **Sponsored placement must be disclosed.**
7.  **Orange, green, and white have consistent semantic roles.**
8.  **The UI must be responsive and usable on mobile and desktop.**
9.  **The backend enforces business rules and permissions.**
10. **Every important screen handles loading, empty, success, and error
    states.**

------------------------------------------------------------------------

## 15. Decisions to Confirm Before Expanding the MVP

The following details should be explicitly decided in product
configuration or project documentation rather than guessed in code.

### Decided for the current MVP

-   Unverified providers appear in search results and are labelled
    unverified. They are not hidden.
-   Unavailable providers are shown below available providers rather than
    hidden. Their profile carries a "Not accepting enquiries" label and a
    notice that a response is not guaranteed, while contact actions stay
    available.
-   Sponsored providers are ranked first within the results that already
    match the search, not across unrelated results, and are labelled
    "Sponsored".
-   Location matching uses the State, LGA, and Town cascade. Coordinates
    are not required.
-   Provider contact details (email, phone, WhatsApp) are shown to
    everyone on the provider profile page only. They never appear in
    search results. WhatsApp is derived from the phone number, so there is
    no separate WhatsApp field.
-   Reviews are written by signed-in customers, one review per customer
    per provider, and the same customer can edit that review later. A
    provider cannot review their own listing. Reviews are not verified
    against a completed booking in the MVP, so they must never be
    presented as verified purchase reviews.
-   Review ratings run from 1 to 5 with no zero rating. The provider
    profile shows the latest five reviews, and the reviewer's own review is
    marked so it can be edited.
-   The app never fabricates ratings, review counts, provider names,
    verification badges, or contact details. If a value is missing, show
    that it is missing.

### Still open

-   Whether a customer can report a provider, and how reports are handled.
-   Whether reviews should later require a completed booking before they
    can be published.

Until a decision is made, choose the simplest safe behaviour, document
it, and keep the implementation easy to change.

------------------------------------------------------------------------

## 16. Definition of Done for a UI Feature

A feature is not complete merely because it looks correct in a
screenshot. Before calling it done, check:

-   [ ] It follows the app's colour, spacing, typography, and component
    conventions.
-   [ ] It works on mobile and desktop.
-   [ ] It has clear loading, empty, success, and error behaviour where
    relevant.
-   [ ] Forms have labels and useful validation messages.
-   [ ] Buttons and links communicate their purpose.
-   [ ] Keyboard focus and accessible labels are present.
-   [ ] The frontend does not invent or hard-code dynamic business data.
-   [ ] Backend permissions and validation protect the operation.
-   [ ] Important business rules have tests.
-   [ ] The page uses the correct controls for the user's role.

------------------------------------------------------------------------

## Final Principle

**Every design and engineering decision should help customers find
relevant providers, help providers present themselves honestly, or make
the marketplace easier and safer to use.** If a feature does none of
these for the MVP, defer it until the core experience is working well.
