import { createRootRoute, createRoute, Router, redirect } from "@tanstack/react-router"
import App from "./App"
import Login from "./pages/Login"
import MapPage from "./pages/Map"
import LocationDetailPage from "./pages/LocationDetail"
import ReviewNew from "./pages/ReviewNew"
import SSO from "./pages/SSO"

const rootRoute = createRootRoute({
    component: App,
    beforeLoad: ({ location }) => {
        // Redirect to login on first load (root path)
        if (location.pathname === '/') {
            throw redirect({ to: '/login' })
        }
    }
})

const loginRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/login",
    component: Login
})

const mapRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/map",
    component: MapPage
})

const locationRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/locations",
    component: LocationDetailPage
})

const reviewRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/review/new",
    component: ReviewNew
})

const SSORoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/sso",
    component: SSO
})

const routeTree = rootRoute.addChildren([loginRoute, mapRoute, locationRoute, reviewRoute, SSORoute])

export const router = new Router({ routeTree })
