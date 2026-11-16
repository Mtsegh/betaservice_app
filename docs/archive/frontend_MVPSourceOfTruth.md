# Betaservice Frontend — MVP Source of Truth

## 1. Technology Stack

```text
Vite
React
TypeScript
Tailwind CSS
React Router
TanStack Query
Axios
React Hook Form
Zod
```

---

# 2. Complete MVP Folder Structure

```text
src/
│
├── app/
│   ├── App.tsx
│   │
│   ├── providers/
│   │   ├── QueryProvider.tsx
│   │   └── AppProviders.tsx
│   │
│   └── routes/
│       ├── AppRoutes.tsx
│       ├── ProtectedRoute.tsx
│       ├── PublicRoute.tsx
│       └── routeConfig.tsx
│
│
├── assets/
│   ├── images/
│   └── icons/
│
│
├── components/
│   │
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Textarea.tsx
│   │   ├── Select.tsx
│   │   ├── Checkbox.tsx
│   │   ├── Radio.tsx
│   │   ├── Modal.tsx
│   │   ├── Dropdown.tsx
│   │   ├── Badge.tsx
│   │   ├── Avatar.tsx
│   │   ├── Spinner.tsx
│   │   ├── Skeleton.tsx
│   │   ├── Alert.tsx
│   │   ├── Toast.tsx
│   │   ├── EmptyState.tsx
│   │   ├── ErrorState.tsx
│   │   ├── Card.tsx
│   │   └── Pagination.tsx
│   │
│   └── layout/
│       ├── Navbar.tsx
│       ├── Sidebar.tsx
│       ├── MobileNav.tsx
│       ├── PageContainer.tsx
│       └── DashboardHeader.tsx
│
│
├── features/
│   │
│   ├── auth/
│   │   │
│   │   ├── api/
│   │   │   └── auth.api.ts
│   │   │
│   │   ├── components/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   ├── LogoutButton.tsx
│   │   │   └── AuthGuard.tsx
│   │   │
│   │   ├── hooks/
│   │   │   ├── useLogin.ts
│   │   │   ├── useRegister.ts
│   │   │   └── useLogout.ts
│   │   │
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   └── RegisterPage.tsx
│   │   │
│   │   ├── types/
│   │   │   └── auth.types.ts
│   │   │
│   │   └── utils/
│   │       └── auth.utils.ts
│   │
│   │
│   ├── providers/
│   │   │
│   │   ├── api/
│   │   │   └── providers.api.ts
│   │   │
│   │   ├── components/
│   │   │   ├── ProviderCard.tsx
│   │   │   ├── ProviderList.tsx
│   │   │   ├── ProviderProfile.tsx
│   │   │   ├── ProviderFilters.tsx
│   │   │   ├── ProviderSearchBar.tsx
│   │   │   ├── AvailabilityBadge.tsx
│   │   │   ├── VerificationBadge.tsx
│   │   │   └── ProviderRating.tsx
│   │   │
│   │   ├── hooks/
│   │   │   ├── useProviders.ts
│   │   │   └── useProvider.ts
│   │   │
│   │   ├── pages/
│   │   │   ├── ProviderSearchPage.tsx
│   │   │   └── ProviderDetailsPage.tsx
│   │   │
│   │   ├── types/
│   │   │   └── provider.types.ts
│   │   │
│   │   └── utils/
│   │       └── provider.utils.ts
│   │
│   │
│   ├── services/
│   │   │
│   │   ├── api/
│   │   │   └── services.api.ts
│   │   │
│   │   ├── components/
│   │   │   ├── ServiceCard.tsx
│   │   │   └── ServiceList.tsx
│   │   │
│   │   ├── hooks/
│   │   │   └── useServices.ts
│   │   │
│   │   └── types/
│   │       └── service.types.ts
│   │
│   │
│   ├── requests/
│   │   │
│   │   ├── api/
│   │   │   └── requests.api.ts
│   │   │
│   │   ├── components/
│   │   │   ├── RequestForm.tsx
│   │   │   ├── RequestCard.tsx
│   │   │   ├── RequestList.tsx
│   │   │   └── RequestStatus.tsx
│   │   │
│   │   ├── hooks/
│   │   │   ├── useRequests.ts
│   │   │   ├── useRequest.ts
│   │   │   ├── useCreateRequest.ts
│   │   │   └── useCancelRequest.ts
│   │   │
│   │   ├── pages/
│   │   │   └── RequestsPage.tsx
│   │   │
│   │   ├── types/
│   │   │   └── request.types.ts
│   │   │
│   │   └── utils/
│   │       └── request.utils.ts
│   │
│   │
│   ├── profile/
│   │   │
│   │   ├── api/
│   │   │   └── profile.api.ts
│   │   │
│   │   ├── components/
│   │   │   ├── ProfileForm.tsx
│   │   │   ├── ProfileHeader.tsx
│   │   │   └── ProfileAvatar.tsx
│   │   │
│   │   ├── hooks/
│   │   │   ├── useProfile.ts
│   │   │   └── useUpdateProfile.ts
│   │   │
│   │   ├── pages/
│   │   │   └── ProfilePage.tsx
│   │   │
│   │   └── types/
│   │       └── profile.types.ts
│   │
│   │
│   └── dashboard/
│       │
│       ├── components/
│       │   ├── StatCard.tsx
│       │   ├── RecentRequests.tsx
│       │   └── DashboardWelcome.tsx
│       │
│       ├── pages/
│       │   ├── ClientDashboardPage.tsx
│       │   └── ProviderDashboardPage.tsx
│       │
│       └── types/
│           └── dashboard.types.ts
│
│
├── layouts/
│   ├── PublicLayout.tsx
│   ├── ClientLayout.tsx
│   └── ProviderLayout.tsx
│
│
├── lib/
│   ├── axios.ts
│   ├── queryClient.ts
│   └── utils.ts
│
│
├── hooks/
│   ├── useDebounce.ts
│   ├── useMediaQuery.ts
│   └── useClickOutside.ts
│
│
├── context/
│   └── AuthContext.tsx
│
│
├── types/
│   ├── user.types.ts
│   ├── api.types.ts
│   └── common.types.ts
│
│
├── utils/
│   ├── formatDate.ts
│   ├── formatCurrency.ts
│   ├── formatLocation.ts
│   └── constants.ts
│
│
├── pages/
│   ├── HomePage.tsx
│   ├── NotFoundPage.tsx
│   └── UnauthorizedPage.tsx
│
│
├── main.tsx
└── index.css
```

---

# 3. The Most Important Architectural Rule

The application is divided into:

```text
APP
│
├── Global UI
│
├── Features
│
├── Layouts
│
├── Shared utilities
│
└── Infrastructure
```

The **features** folder contains the actual business functionality.

For example:

```text
features/
└── providers/
    ├── api/
    ├── components/
    ├── hooks/
    ├── pages/
    ├── types/
    └── utils/
```

Everything specifically related to providers stays here.

---

# 4. What Each Layer Does

## `app/`

Application-level configuration.

```text
app/
├── App.tsx
├── providers/
└── routes/
```

This is where React Router, TanStack Query and other application-wide providers are connected.

It should not contain provider-search business logic.

---

# 5. `components/ui/`

These are completely reusable building blocks.

Examples:

```text
Button
Input
Modal
Badge
Avatar
Card
Spinner
Skeleton
```

They should generally have **no knowledge of Betaservice's business rules**.

For example:

```tsx
<Button>
    Find Provider
</Button>
```

and:

```tsx
<Button variant="danger">
    Cancel Request
</Button>
```

The Button doesn't know what a provider or request is.

---

# 6. `components/layout/`

Reusable structural components.

```text
Navbar
Sidebar
MobileNav
PageContainer
DashboardHeader
```

These determine how pages are laid out.

---

# 7. `features/`

This is the heart of the application.

Each feature is a self-contained business domain.

For the MVP:

```text
auth
providers
services
requests
profile
dashboard
```

---

# 8. Provider Feature

The provider feature is responsible for finding and viewing providers.

```text
features/providers/

├── api/
│   └── providers.api.ts
│
├── components/
│   ├── ProviderCard.tsx
│   ├── ProviderList.tsx
│   ├── ProviderProfile.tsx
│   ├── ProviderFilters.tsx
│   ├── ProviderSearchBar.tsx
│   ├── AvailabilityBadge.tsx
│   ├── VerificationBadge.tsx
│   └── ProviderRating.tsx
│
├── hooks/
│   ├── useProviders.ts
│   └── useProvider.ts
│
├── pages/
│   ├── ProviderSearchPage.tsx
│   └── ProviderDetailsPage.tsx
│
├── types/
│   └── provider.types.ts
│
└── utils/
    └── provider.utils.ts
```

The flow is:

```text
ProviderSearchPage
        ↓
useProviders()
        ↓
providers.api.ts
        ↓
Axios
        ↓
Backend API
```

---

# 9. TanStack Query

TanStack Query belongs inside the feature that owns the data.

For example:

```text
features/providers/hooks/useProviders.ts
```

```tsx
export function useProviders() {
    return useQuery({
        queryKey: ["providers"],
        queryFn: getProviders,
    });
}
```

The page simply consumes the hook:

```tsx
const {
    data,
    isLoading,
    isError,
} = useProviders();
```

The page does **not** need to know how Axios works.

---

# 10. API Layer

Each feature owns its API functions.

Example:

```text
features/providers/api/providers.api.ts
```

```tsx
import api from "@/lib/axios";

export async function getProviders() {
    const response = await api.get("/providers/");
    return response.data;
}

export async function getProvider(id: number) {
    const response = await api.get(`/providers/${id}/`);
    return response.data;
}
```

The API layer talks to the backend.

It does not render UI.

---

# 11. Requests

Requests represent the MVP interaction between a client and provider.

```text
features/requests/

├── api/
│   └── requests.api.ts
│
├── components/
│   ├── RequestForm.tsx
│   ├── RequestCard.tsx
│   ├── RequestList.tsx
│   └── RequestStatus.tsx
│
├── hooks/
│   ├── useRequests.ts
│   ├── useRequest.ts
│   ├── useCreateRequest.ts
│   └── useCancelRequest.ts
│
├── pages/
│   └── RequestsPage.tsx
│
├── types/
│   └── request.types.ts
│
└── utils/
    └── request.utils.ts
```

The MVP request lifecycle is:

```text
Client
   │
   │ creates request
   ↓
Searching
   │
   │ provider accepts
   ↓
Accepted
   │
   │ service completed
   ↓
Completed
```

Other possible states:

```text
Pending
Searching
Accepted
Completed
Cancelled
Failed
```

The frontend should display the state returned by the backend rather than inventing its own request state.

---

# 12. Services

Services represent the actual services providers offer.

```text
features/services/

├── api/
│   └── services.api.ts
│
├── components/
│   ├── ServiceCard.tsx
│   └── ServiceList.tsx
│
├── hooks/
│   └── useServices.ts
│
└── types/
    └── service.types.ts
```

For example:

```text
Electrician
Plumber
Painter
Cleaner
Mechanic
```

A provider can have multiple services.

---

# 13. Authentication

```text
features/auth/

├── api/
│   └── auth.api.ts
│
├── components/
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   ├── LogoutButton.tsx
│   └── AuthGuard.tsx
│
├── hooks/
│   ├── useLogin.ts
│   ├── useRegister.ts
│   └── useLogout.ts
│
├── pages/
│   ├── LoginPage.tsx
│   └── RegisterPage.tsx
│
├── types/
│   └── auth.types.ts
│
└── utils/
    └── auth.utils.ts
```

Authentication is separate because both clients and providers use it.

---

# 14. Profile

Profile handles user profile information.

```text
features/profile/

├── api/
│   └── profile.api.ts
│
├── components/
│   ├── ProfileForm.tsx
│   ├── ProfileHeader.tsx
│   └── ProfileAvatar.tsx
│
├── hooks/
│   ├── useProfile.ts
│   └── useUpdateProfile.ts
│
├── pages/
│   └── ProfilePage.tsx
│
└── types/
    └── profile.types.ts
```

Provider-specific profile information can later be extended without changing the overall architecture.

---

# 15. Dashboard

The dashboard is primarily a composition of other features.

```text
features/dashboard/

├── components/
│   ├── StatCard.tsx
│   ├── RecentRequests.tsx
│   └── DashboardWelcome.tsx
│
├── pages/
│   ├── ClientDashboardPage.tsx
│   └── ProviderDashboardPage.tsx
│
└── types/
    └── dashboard.types.ts
```

The dashboard should **not duplicate provider/request API logic**.

For example:

```text
ClientDashboard
      ↓
useRequests()
      ↓
requests feature
```

rather than creating:

```text
dashboard/api/getClientRequests.ts
```

That would duplicate the request feature's responsibility.

---

# 16. Layouts

```text
layouts/
├── PublicLayout.tsx
├── ClientLayout.tsx
└── ProviderLayout.tsx
```

## PublicLayout

Used for:

```text
Home
Login
Register
```

## ClientLayout

Used for:

```text
Client Dashboard
Provider Search
Provider Details
Requests
Profile
```

## ProviderLayout

Used for:

```text
Provider Dashboard
Requests
Profile
Services
```

---

# 17. Global Infrastructure

## `lib/axios.ts`

One central Axios instance.

```text
lib/
└── axios.ts
```

Conceptually:

```text
Components
    ↓
TanStack Query
    ↓
Feature API
    ↓
Axios instance
    ↓
Backend
```

Do not create separate Axios instances in every component.

---

# 18. Query Client

```text
lib/queryClient.ts
```

This contains the application's TanStack Query client.

Then:

```text
main.tsx
    ↓
AppProviders
    ↓
QueryProvider
    ↓
App
```

---

# 19. Shared Hooks

Only put genuinely application-wide hooks here.

```text
hooks/
├── useDebounce.ts
├── useMediaQuery.ts
└── useClickOutside.ts
```

A provider-specific hook belongs here:

```text
features/providers/hooks/
```

not in the global `hooks/` directory.

---

# 20. Shared Types

Only types that genuinely cross multiple features belong here.

```text
types/
├── user.types.ts
├── api.types.ts
└── common.types.ts
```

Provider-specific types belong here:

```text
features/providers/types/
```

Request-specific types belong here:

```text
features/requests/types/
```

This prevents a giant global `types.ts` file.

---

# 21. Utils

Global utilities:

```text
utils/
├── formatDate.ts
├── formatCurrency.ts
├── formatLocation.ts
└── constants.ts
```

If a utility only makes sense for providers:

```text
features/providers/utils/
```

If it makes sense throughout the application:

```text
utils/
```

---

# 22. Pages

The global `pages/` directory should remain small.

```text
pages/
├── HomePage.tsx
├── NotFoundPage.tsx
└── UnauthorizedPage.tsx
```

Business pages belong to their features:

```text
features/providers/pages/
features/requests/pages/
features/auth/pages/
features/profile/pages/
features/dashboard/pages/
```

This is intentional.

---

# 23. Routing

Routes should map URLs to feature pages.

Conceptually:

```text
/
├── login
├── register
│
├── dashboard
│
├── providers
│   └── :id
│
├── requests
│
└── profile
```

And the dashboard routes are protected according to the user's role.

```text
Client
    ↓
ClientLayout
    ↓
Client pages

Provider
    ↓
ProviderLayout
    ↓
Provider pages
```

---

# 24. Component Reusability Rules

Use this rule:

### Generic → `components/`

```text
Button
Input
Modal
Badge
Avatar
Card
Spinner
```

### Feature-specific → `features/<feature>/components/`

```text
ProviderCard
RequestCard
ProviderRating
RequestStatus
LoginForm
```

### Page-specific → keep inside the page

Don't create a component merely because a JSX section exists.

Extract it when:

```text
1. It is reused
2. It is complex
3. It has its own responsibility
4. It makes the page significantly easier to understand
```

---

# 25. The Reusability Pattern

Components should receive data through props.

For example:

```tsx
<ProviderCard provider={provider} />
```

not:

```tsx
<ProviderCard />
```

with the component secretly fetching its own provider.

The preferred separation is:

```text
Page
 ↓
Query Hook
 ↓
Data
 ↓
Component
 ↓
UI
```

Example:

```tsx
const { data: providers } = useProviders();

return (
    <ProviderList providers={providers} />
);
```

---

# 26. Avoid This Architecture

Do NOT gradually turn the project into:

```text
components/
    200 components

hooks/
    100 hooks

api/
    100 api files

types/
    one 3000-line file

utils/
    one 2000-line file
```

That is exactly what the feature architecture is designed to prevent.

---

# 27. Final Mental Model

Think about every feature like a mini-application.

```text
providers/
│
├── api/          → talks to backend
│
├── hooks/        → TanStack Query logic
│
├── types/        → TypeScript models
│
├── components/   → provider UI
│
├── pages/        → provider screens
│
└── utils/        → provider-specific helpers
```

And the whole application becomes:

```text
                    BETASERVICE
                         │
        ┌────────────────┼────────────────┐
        │                │                │
      APP             FEATURES         SHARED
        │                │                │
     Routes          auth              UI
     Providers       providers         Layout
                     services          Hooks
                     requests          Utils
                     profile
                     dashboard
```

---

# 28. MVP Boundary

For the first version, the frontend officially contains:

```text
Authentication
        ↓
User/Profile
        ↓
Service discovery
        ↓
Provider search
        ↓
Provider profile
        ↓
Provider availability
        ↓
Client request
        ↓
Provider accepts/rejects
        ↓
Request status
        ↓
Dashboard
```

Do NOT add complex features such as:

```text
Real-time chat
Complex booking calendars
Escrow
Advanced payments
Subscriptions
Provider bidding
Complex scheduling
Live tracking
```

until the core marketplace workflow works.

---

# 29. The Core MVP Flow

The most important flow in the entire frontend is:

```text
                  CLIENT
                    │
                    ▼
             Search Services
                    │
                    ▼
             Find Providers
                    │
                    ▼
            Provider Details
                    │
                    ▼
             Send Request
                    │
                    ▼
                SEARCHING
                    │
                    ▼
           Provider Responds
              │           │
              ▼           ▼
           ACCEPTED     REJECTED
              │
              ▼
           COMPLETED
```

The frontend architecture exists primarily to make this flow clean, maintainable and easy to extend.

---

# 30. Source-of-Truth Rule

When adding a new feature, ask:

**"Which business domain owns this?"**

If the answer is:

```text
Provider
```

put it under:

```text
features/providers/
```

If:

```text
Request
```

put it under:

```text
features/requests/
```

If:

```text
Authentication
```

put it under:

```text
features/auth/
```

If it is generic UI:

```text
components/ui/
```

If it is application infrastructure:

```text
lib/
app/
```

This rule is more important than memorizing the folder tree.

---

# 31. Final Architecture

```text
src/
│
├── app/                    # Application configuration
├── assets/                 # Static assets
├── components/             # Reusable UI and layout
│
├── features/               # Business features
│   ├── auth/
│   ├── providers/
│   ├── services/
│   ├── requests/
│   ├── profile/
│   └── dashboard/
│
├── layouts/                # Public/client/provider layouts
├── lib/                    # Axios + TanStack Query infrastructure
├── hooks/                  # Global reusable hooks
├── context/                # Global React context
├── types/                  # Truly shared types
├── utils/                  # Truly shared utilities
├── pages/                  # Global pages
│
├── main.tsx                # Application entry point
└── index.css               # Global Tailwind/CSS
```

**This is the folder structure I would treat as the canonical Betaservice frontend MVP architecture.**