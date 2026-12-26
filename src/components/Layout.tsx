import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { BackToTop } from './BackToTop';
import { CartDrawer } from './CartDrawer';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  if (isAdminRoute) {
    return (
      <div key={pathname} className="min-h-screen bg-[#F4F9FC] text-[#172B4D] animate-page-enter">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#172B4D]">
      <Navbar />
      <main key={pathname} className="flex-1 animate-page-enter">
        {children}
      </main>
      <Footer />
      <BackToTop />
      <FloatingWhatsApp />
      <CartDrawer />
    </div>
  );
}
