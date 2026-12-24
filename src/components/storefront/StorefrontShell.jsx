import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";
import CartDrawer from "@/components/storefront/CartDrawer";

export default function StorefrontShell({ children, announcements }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF5]">
      <Header announcements={announcements} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
