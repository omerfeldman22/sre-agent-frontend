import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import App from "./App";
import { ProductCatalog } from "./pages/ProductCatalog";
import { ProductDetail } from "./pages/ProductDetail";
import { OrderList } from "./pages/OrderList";
import { OrderDetail } from "./pages/OrderDetail";
import { CreateOrder } from "./pages/CreateOrder";
import { InventoryDashboard } from "./pages/InventoryDashboard";
import { initTelemetry } from "./telemetry/appInsights";
import "./index.css";

// Initialize Application Insights
initTelemetry();

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/products" replace /> },
      { path: "products", element: <ProductCatalog /> },
      { path: "products/:id", element: <ProductDetail /> },
      { path: "orders", element: <OrderList /> },
      { path: "orders/create", element: <CreateOrder /> },
      { path: "orders/:id", element: <OrderDetail /> },
      { path: "inventory", element: <InventoryDashboard /> },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
