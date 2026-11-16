import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * Resets the scroll position and moves focus to the page container whenever the
 * user navigates to another page.
 *
 * BrowserRouter does not restore scroll on its own, so a long page (the home
 * page footer, for example) leaves the next page scrolled to the same offset.
 * Back and forward are left alone so the browser can return people to where
 * they were, and so focus is not moved during history traversal.
 */
export default function ScrollToTop() {
    const { pathname, search, hash } = useLocation()
    const navigationType = useNavigationType()

    useLayoutEffect(() => {
        if (navigationType === 'POP') return

        // In-page anchors still win when a link points at one.
        if (hash) {
            try {
                const target = document.getElementById(decodeURIComponent(hash.slice(1)))
                if (target) {
                    target.scrollIntoView()
                    return
                }
            } catch {
                // Malformed hash (e.g. "#%E0%A4%A"): fall through to the top reset.
            }
        }

        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })

        // Move focus so assistive tech starts reading from the top of the new
        // page. `preventScroll` keeps focus from undoing the reset above.
        document.getElementById('main-content')?.focus({ preventScroll: true })
    }, [pathname, search, hash, navigationType])

    return null
}
