import { CartProvider } from "@/context/CartContext";
import { StoreProvider } from "@/context/StoreContext";
import { themeCss } from "@/lib/theme";
import { stores, type StoreKey } from "@/stores";
import { Menu } from "./Menu";

/** Página completa de uma loja: tema + dados + sacola + cardápio */
export function StorePage({ storeKey }: { storeKey: StoreKey }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeCss(stores[storeKey]) }} />
      <StoreProvider storeKey={storeKey}>
        <CartProvider>
          <Menu />
        </CartProvider>
      </StoreProvider>
    </>
  );
}
