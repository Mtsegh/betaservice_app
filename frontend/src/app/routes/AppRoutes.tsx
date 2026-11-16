import { Routes, Route } from 'react-router-dom'
import PublicLayout from '@/layouts/PublicLayout'
import AppLayout from '@/layouts/AppLayout'
import MinimalLayout from '@/layouts/MinimalLayout'
import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'
import HowItWorksPage from '@/pages/HowItWorksPage'
import AboutUsPage from '@/pages/AboutUsPage'
import ContactPage from '@/pages/ContactPage'
import HelpPage from '@/pages/HelpPage'
import PrivacyPolicyPage from '@/pages/PrivacyPolicyPage'
import TermsOfServicePage from '@/pages/TermsOfServicePage'
import CookiePolicyPage from '@/pages/CookiePolicyPage'
import LoginPage from '@/features/auth/pages/LoginPage'
import RegisterPage from '@/features/auth/pages/RegisterPage'
import VerifyEmailPage from '@/features/auth/pages/VerifyEmailPage'
import VerifyEmailSentPage from '@/features/auth/pages/VerifyEmailSentPage'
import ForgotPasswordPage from '@/features/auth/pages/ForgotPasswordPage'
import ResetPasswordPage from '@/features/auth/pages/ResetPasswordPage'
import ChangePasswordPage from '@/features/auth/pages/ChangePasswordPage'
import DashboardPage from '@/features/dashboard/pages/DashboardPage'
import { RedirectAuthenticatedUser, RequireAuth } from '@/features/auth/components/AuthRouteGuards'
import { RedirectCompletedProfile, RequireProfile } from '@/features/profile/components/RequireProfile'
import ProfileSetupPage from '@/features/profile/pages/ProfileSetupPage'
import ProfilePage from '@/features/profile/pages/ProfilePage'
import ProviderSearchPage from '@/features/providers/pages/ProviderSearchPage'
import NearbyProvidersPage from '@/features/providers/pages/NearbyProvidersPage'
import ProviderDetailPage from '@/features/providers/pages/ProviderDetailPage'
import ProviderVerificationPage from '@/features/verification/pages/ProviderVerificationPage'
import VerificationReturnPage from '@/features/verification/pages/VerificationReturnPage'
import RequireProvider from '@/features/verification/components/RequireProvider'


export default function AppRoutes() {
    return (
        <Routes data-theme="light">
            {/* public routes */}
            <Route element={<PublicLayout />}>
                <Route path={'/'} element={<HomePage />} />
                <Route path={'/providers'} element={<ProviderSearchPage />} />
                <Route path={'/providers/:id'} element={<ProviderDetailPage />} />
                <Route path={'/how-it-works'} element={<HowItWorksPage />} />
                <Route path={'/about-us'} element={<AboutUsPage />} />
                <Route path={'/contact'} element={<ContactPage />} />
                <Route path={'/help'} element={<HelpPage />} />
                <Route path={'/privacy-policy'} element={<PrivacyPolicyPage />} />
                <Route path={'/terms-of-service'} element={<TermsOfServicePage />} />
                <Route path={'/cookie-policy'} element={<CookiePolicyPage />} />
                <Route element={<RedirectAuthenticatedUser />}>
                    <Route path={'/login'} element={<LoginPage />} />
                    <Route path={'/signup'} element={<RegisterPage />} />
                </Route>
                <Route path={'/verify-email'} element={<VerifyEmailPage />} />
                <Route path={'/verify-email/sent'} element={<VerifyEmailSentPage />} />
                <Route path={'/forgot-password'} element={<ForgotPasswordPage />} />
                <Route path={'/reset-password/:uid/:token'} element={<ResetPasswordPage />} />
                <Route path={'*'} element={<NotFoundPage />} />
            </Route>

            {/* authenticated routes */}
            <Route element={<RequireAuth />}>
                <Route element={<RedirectCompletedProfile />}>
                    <Route element={<MinimalLayout />}>
                        <Route path={'/setup'} element={<ProfileSetupPage />} />
                    </Route>
                </Route>
                <Route element={<AppLayout />}>
                    <Route path={'/change-password'} element={<ChangePasswordPage />} />
                </Route>
                <Route element={<RequireProfile />}>
                    <Route element={<AppLayout />}>
                        <Route path={'/dashboard'} element={<DashboardPage />} />
                        <Route path={'/profile'} element={<ProfilePage />} />
                        <Route path={'/nearby'} element={<NearbyProvidersPage />} />
                        <Route element={<RequireProvider />}>
                            <Route path={'/verification'} element={<ProviderVerificationPage />} />
                            <Route path={'/verification/return'} element={<VerificationReturnPage />} />
                        </Route>
                    </Route>
                </Route>
            </Route>

        </Routes>
    )
}
