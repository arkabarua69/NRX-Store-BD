import { AnimatePresence } from "framer-motion";
import { Suspense, lazy } from "react";
import { Toaster } from "react-hot-toast";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { LoadingSpinner } from "./components/common/LoadingSpinner";
import { PageTransition } from "./components/common/PageTransition";
import { SiteLayout } from "./components/layout/SiteLayout";
import { ProtectedRoute } from "./components/routing/ProtectedRoute";
import { ScrollToTop } from "./components/routing/ScrollToTop";
const AdminLayout = lazy(() => import("./components/admin/AdminLayout").then((module) => ({ default: module.AdminLayout })));
const AdminLoginPage = lazy(() => import("./pages/AdminLoginPage").then((module) => ({ default: module.AdminLoginPage })));
const AdminOverviewPage = lazy(() => import("./pages/admin/AdminOverviewPage").then((module) => ({ default: module.AdminOverviewPage })));
const AdminSectionsPage = lazy(() => import("./pages/admin/AdminSectionsPage").then((module) => ({ default: module.AdminSectionsPage })));
const AdminCategoriesPage = lazy(() => import("./pages/admin/AdminCategoriesPage").then((module) => ({ default: module.AdminCategoriesPage })));
const AdminPackagesPage = lazy(() => import("./pages/admin/AdminPackagesPage").then((module) => ({ default: module.AdminPackagesPage })));
const AdminOrdersPage = lazy(() => import("./pages/admin/AdminOrdersPage").then((module) => ({ default: module.AdminOrdersPage })));
const AdminContactsPage = lazy(() => import("./pages/admin/AdminContactsPage").then((module) => ({ default: module.AdminContactsPage })));
const AdminSettingsPage = lazy(() => import("./pages/admin/AdminSettingsPage").then((module) => ({ default: module.AdminSettingsPage })));
const BlogPage = lazy(() => import("./pages/BlogPage").then((module) => ({ default: module.BlogPage })));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage").then((module) => ({ default: module.BlogPostPage })));
const HomePage = lazy(() => import("./pages/HomePage").then((module) => ({ default: module.HomePage })));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage").then((module) => ({ default: module.NotFoundPage })));
const PaymentFailPage = lazy(() => import("./pages/PaymentFailPage").then((module) => ({ default: module.PaymentFailPage })));
const PaymentSuccessPage = lazy(() => import("./pages/PaymentSuccessPage").then((module) => ({ default: module.PaymentSuccessPage })));
const TopUpPage = lazy(() => import("./pages/TopUpPage").then((module) => ({ default: module.TopUpPage })));
const TrackPage = lazy(() => import("./pages/TrackPage").then((module) => ({ default: module.TrackPage })));
function withTransition(element, key) {
    return <PageTransition key={key}>{element}</PageTransition>;
}
function App() {
    const location = useLocation();
    return (<>
      <ScrollToTop />
      <Toaster position="top-right"/>
      <Suspense fallback={<LoadingSpinner />}>
        <AnimatePresence mode="wait" key={location.pathname}>
          <Routes location={location}>
            <Route element={<SiteLayout />}>
              <Route path="/" element={withTransition(<HomePage />, "home")}/>
              <Route path="/topup" element={withTransition(<TopUpPage />, "topup")}/>
              <Route path="/topup/:categorySlug" element={withTransition(<TopUpPage />, "topup-category")}/>
              <Route path="/track" element={withTransition(<TrackPage />, "track")}/>
              <Route path="/blog/:slug" element={withTransition(<BlogPostPage />, "blog-post")}/>
              <Route path="/blog" element={withTransition(<BlogPage />, "blog")}/>
              <Route path="/payment/success" element={withTransition(<PaymentSuccessPage />, "payment-success")}/>
              <Route path="/payment/fail" element={withTransition(<PaymentFailPage />, "payment-fail")}/>
              <Route path="/payment/failure" element={withTransition(<PaymentFailPage />, "payment-fail")}/>
              <Route path="/payment/cancel" element={withTransition(<PaymentFailPage />, "payment-fail")}/>
              <Route path="/home" element={<Navigate to="/" replace/>}/>
              <Route path="*" element={withTransition(<NotFoundPage />, "not-found")}/>
            </Route>
            <Route path="/admin/login" element={withTransition(<AdminLoginPage />, "admin-login")}/>
            <Route path="/admin" element={<ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>}>
              <Route index element={<Navigate to="/admin/overview" replace/>}/>
              <Route path="overview" element={withTransition(<AdminOverviewPage />, "admin-overview")}/>
              <Route path="sections" element={withTransition(<AdminSectionsPage />, "admin-sections")}/>
              <Route path="categories" element={withTransition(<AdminCategoriesPage />, "admin-categories")}/>
              <Route path="packages" element={withTransition(<AdminPackagesPage />, "admin-packages")}/>
              <Route path="orders" element={withTransition(<AdminOrdersPage />, "admin-orders")}/>
              <Route path="contacts" element={withTransition(<AdminContactsPage />, "admin-contacts")}/>
              <Route path="content" element={<Navigate to="/admin/contacts" replace/>}/>
              <Route path="settings" element={withTransition(<AdminSettingsPage />, "admin-settings")}/>
              <Route path="*" element={<Navigate to="/admin/overview" replace/>}/>
            </Route>
          </Routes>
        </AnimatePresence>
      </Suspense>
    </>);
}
export default App;
