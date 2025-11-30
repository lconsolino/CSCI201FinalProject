import { createRootRoute, createRoute, Router } from "@tanstack/react-router"
import App from "./App"
import Login from "./pages/Login"
import MapPage from "./pages/Map"
import LocationDetailPage from "./pages/LocationDetail"
import ReviewNew from "./pages/ReviewNew"

const rootRoute = createRootRoute({
    component: App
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

const routeTree = rootRoute.addChildren([loginRoute, mapRoute, locationRoute, reviewRoute])

export const router = new Router({ routeTree })
