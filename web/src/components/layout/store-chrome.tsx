import { AnnouncementBar } from "./announcement";
import { Footer } from "./footer";
import { Header } from "./header";
import { CartProvider } from "../store/cart-context";
import { CartDrawer } from "../store/cart-drawer";

export function StoreChrome({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <a href="#main" className="sr-only z-[100] rounded-full bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Ir al contenido
      </a>
      <AnnouncementBar />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <CartDrawer />
    </CartProvider>
  );
}
