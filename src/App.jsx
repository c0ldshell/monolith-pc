import { StoreProvider, useStore } from './context/StoreContext.jsx';
import { Header } from './components/Header.jsx';
import { Footer } from './components/Footer.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { CheckoutModal } from './components/CheckoutModal.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { ConfiguratorPage } from './pages/ConfiguratorPage.jsx';
import { PrebuiltsPage } from './pages/PrebuiltsPage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';

function ToastStack() {
  const { toasts } = useStore();
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast-item">
          <span
            className={`toast-dot ${toast.tone === 'ok' ? 'toast-dot--ok' : ''}`}
            aria-hidden="true"
          />
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}

function AppShell() {
  const { page } = useStore();

  return (
    <div className="app-shell">
      <Header />
      <main className="app-main">
        {page === 'landing' && <LandingPage />}
        {page === 'configurator' && <ConfiguratorPage />}
        {page === 'builds' && <PrebuiltsPage />}
        {page === 'about' && <AboutPage />}
      </main>
      <Footer />
      <CartDrawer />
      <CheckoutModal />
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
