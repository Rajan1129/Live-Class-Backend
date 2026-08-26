import React from "react";
import "./App.css";
import { Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { SessionProvider } from "./context/sessionContext";
import { ROUTES } from "./utils/constants";

import Header from "./components/Header";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/HomePage";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import HostSession from "./pages/HostSession";
import JoinSession from "./pages/JoinSession";

import { Toaster } from "react-hot-toast";

function Layout({
  children,
  showHeader = true,
  showFooter = true,
}) {
  return (
    <>
      {showHeader && <Header />}

      <main className={showHeader ? "pt-16" : ""}>
        {children}
      </main>

      {showFooter && <Footer />}
    </>
  );
}

const App = () => {
  return (
    <AuthProvider>
      <SessionProvider>

        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: "#363636",
              color: "#fff",
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: "#10b981",
                secondary: "#fff",
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: "#ef4444",
                secondary: "#fff",
              },
            },
          }}
        />

        <Routes>
          {/* Home */}
          <Route
            path={ROUTES.HOME || "/"}
            element={
              <Layout>
                <Home />
              </Layout>
            }
          />

          {/* Login */}
          <Route
            path={ROUTES.LOGIN}
            element={
              <Layout showHeader={false} showFooter={false}>
                <Auth />
              </Layout>
            }
          />

          {/* Register */}
          <Route
            path={ROUTES.REGISTER}
            element={
              <Layout showHeader={false} showFooter={false}>
                <Auth />
              </Layout>
            }
          />

          {/* Dashboard */}
          <Route
            path={ROUTES.DASHBOARD}
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Host Session */}
          <Route
            path={ROUTES.HOST}
            element={
              <ProtectedRoute>
                <Layout>
                  <HostSession />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Join Session */}
          <Route
            path={ROUTES.JOIN}
            element={
              <ProtectedRoute>
                <Layout>
                  <JoinSession />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route
            path="*"
            element={
              <Layout showHeader={false} showFooter={false}>
                <div className="min-h-screen flex items-center justify-center">
                  <div className="text-center">
                    <h1 className="text-5xl font-bold">404</h1>

                    <p className="mt-4 text-gray-600">
                      Page not found
                    </p>

                    <a
                      href="/"
                      className="mt-6 inline-block text-blue-600 hover:text-blue-700"
                    >
                      Go Home
                    </a>
                  </div>
                </div>
              </Layout>
            }
          />
        </Routes>

      </SessionProvider>
    </AuthProvider>
  );
};

export default App;