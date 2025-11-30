import { createRootRoute, createRoute, Router } from "@tanstack/react-router"
import App from "./App"
import Login from "./pages/Login"
import MapPage from "./pages/Map"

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

const routeTree = rootRoute.addChildren([loginRoute, mapRoute])

export const router = new Router({ routeTree })