import { orderItemImage } from "./lib/product-variants.js";
import { HomeCouponPopup } from "./components/StoreCoupons.jsx";
import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";

import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { supabase } from "./lib/supabase";
const AdminPanel = lazy(() => import("./AdminPanel"));
const OurStory = lazy(() => import("./OurStory"));
const ContactUs = lazy(() => import("./ContactUs"));

import { SOCIAL, AVAILABLE_SIZES, products } from "./data/storefront.js";
import { imageUrl, resolveGalleryMedia } from "./data/media.js";
import { cartAvailabilityError } from "./lib/inventory.js";
import { activeCatalogProducts, syncProductVisibility } from "./lib/catalog.js";
import { initializeMetaPixel, trackMetaEvent, trackMetaPurchaseOnce } from "./lib/meta-pixel.js";
import { productIdFromHash } from "./lib/product-sharing.js";
import { createNavigation, readRoute } from "./lib/navigation.js";

import { ADMIN_HASH, PENDING_CHECKOUT_KEY } from "./data/app.js";
import { Header } from "./components/Header.jsx";
import { Footer } from "./components/Footer.jsx";
import { FloatingSocials } from "./components/FloatingSocials.jsx";
import { CartDrawer } from "./components/CartDrawer.jsx";

import { GoogleSignInScreen } from "./components/GoogleSignInScreen.jsx";
import { Home } from "./pages/Home.jsx";
const Shop = lazy(() => import("./pages/Shop.jsx").then((module) => ({ default: module.Shop })));
const ProductDetail = lazy(() =>
  import("./pages/ProductDetail.jsx").then((module) => ({ default: module.ProductDetail })),
);
const Wishlist = lazy(() =>
  import("./pages/Wishlist.jsx").then((module) => ({ default: module.Wishlist })),
);
const CustomerAccount = lazy(() =>
  import("./pages/CustomerAccount.jsx").then((module) => ({ default: module.CustomerAccount })),
);
const Checkout = lazy(() =>
  import("./pages/Checkout.jsx").then((module) => ({ default: module.Checkout })),
);

export function App() {
  const [productCatalog, setProductCatalog] = useState(products);
  const [shopCategories, setShopCategories] = useState(() =>
    [...new Set(products.map((p) => p.category))].sort(),
  );
  const [catalogLoading, setCatalogLoading] = useState(Boolean(supabase));
  const [catalogError, setCatalogError] = useState("");
  const [adminMode, setAdminMode] = useState(() => window.location.hash === ADMIN_HASH);
  const [initialRoute] = useState(() => readRoute(window.location.hash, window.history.state));
  const [page, setPage] = useState(initialRoute.page);
  const [selectedProduct, setSelectedProduct] = useState(() =>
    productIdFromHash(window.location.hash) ? null : products[0],
  );
  useEffect(() => {
    const resolveSharedProduct = () => {
      const id = productIdFromHash(window.location.hash);
      if (id)
        setSelectedProduct(productCatalog.find((product) => String(product.id) === id) || null);
    };
    resolveSharedProduct();
  }, [productCatalog]);
  const [cart, setCart] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("atelier-wishlist") || "[]").map(Number);
    } catch {
      return [];
    }
  });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialRoute.category || "All pieces");
  const [bagOpen, setBagOpen] = useState(Boolean(initialRoute.bagOpen));
  const [checkoutItem, setCheckoutItem] = useState(initialRoute.checkoutItem || null);
  const [checkoutFromBag, setCheckoutFromBag] = useState(initialRoute.checkoutFromBag || false);
  const [user, setUser] = useState(null);
  const [customerProfile, setCustomerProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(supabase));
  const catalogHasLoaded = useRef(false);
  const [cashfreeReturn, setCashfreeReturn] = useState(() => {
    const orderId = new URLSearchParams(window.location.search).get("order_id");
    return orderId ? { orderId, status: "verifying" } : null;
  });
  useEffect(() => {
    initializeMetaPixel();
  }, []);
  useEffect(() => {
    trackMetaEvent("PageView");
  }, [page, category]);
  useEffect(() => {
    if (page === "product" && selectedProduct) {
      trackMetaEvent("ViewContent", {
        content_ids: [String(selectedProduct.id)],
        content_name: selectedProduct.name,
        content_type: "product",
        value: Number(selectedProduct.price || 0),
        currency: "INR",
      });
    }
  }, [page, selectedProduct?.id]);
  useEffect(() => {
    if (cashfreeReturn?.status === "paid") {
      trackMetaPurchaseOnce(cashfreeReturn.orderId, cashfreeReturn.amount);
    }
  }, [cashfreeReturn?.status, cashfreeReturn?.orderId, cashfreeReturn?.amount]);
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const loadCategories = async () => {
      const { data, error } = await supabase.from("categories").select("name").order("name");
      if (!active) return;
      if (!error && data) setShopCategories(data.map((row) => row.name));
    };
    void loadCategories();
    const channel = supabase
      .channel("shop-categories")
      .on("postgres_changes", { event: "*", schema: "public", table: "categories" }, loadCategories)
      .subscribe();
    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, []);
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const syncProductCatalog = async () => {
      const { data, error } = await supabase.from("products").select("*").eq("is_active", true);
      if (!active) return;
      if (error || !data) {
        console.error("Could not sync storefront product availability.", error?.message);
        if (!catalogHasLoaded.current) {
          setProductCatalog([]);
          setCatalogError("Products are temporarily unavailable. Please refresh and try again.");
          setCatalogLoading(false);
        }
        return;
      }
      catalogHasLoaded.current = true;
      setCatalogError("");
      const synchronizedProducts = syncProductVisibility(products, data, {
        resolveImage: imageUrl,
        resolveGalleryItem: resolveGalleryMedia,
      });
      setProductCatalog(synchronizedProducts);
      const visibleIds = new Set(synchronizedProducts.map((product) => String(product.id)));
      setCart((current) => current.filter((item) => visibleIds.has(String(item.id))));
      setCatalogLoading(false);
    };
    void syncProductCatalog();
    const refresh = () => void syncProductCatalog();
    const channel = supabase
      .channel("store-product-visibility")
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, refresh)
      .subscribe();
    const interval = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      void supabase.removeChannel(channel);
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const navigation = useRef(null);
  const catalogRef = useRef(productCatalog);
  catalogRef.current = productCatalog;
  const routeSnapshot = useRef(null);
  routeSnapshot.current = {
    page,
    category,
    productId: selectedProduct?.id,
    checkoutItem,
    checkoutFromBag,
    bagOpen,
  };
  useEffect(() => {
    navigation.current = createNavigation(
      window,
      () => routeSnapshot.current,
      (route) => {
        setCashfreeReturn(null);
        setAdminMode(window.location.hash === ADMIN_HASH);
        setPage(route.page);
        setCategory(route.category || "All pieces");
        setBagOpen(Boolean(route.bagOpen));
        if (route.page === "product")
          setSelectedProduct(
            catalogRef.current.find((product) => String(product.id) === String(route.productId)) ||
              null,
          );
        if (route.page === "checkout") {
          setCheckoutItem(route.checkoutItem);
          setCheckoutFromBag(Boolean(route.checkoutFromBag));
        }
      },
    );
    return () => navigation.current.destroy();
  }, []);
  // Resume the selected items after returning from Google sign-in.
  const restorePendingCheckout = () => {
    const pending = sessionStorage.getItem(PENDING_CHECKOUT_KEY);
    if (!pending) return;
    try {
      const item = JSON.parse(pending);
      if (item?.id || item?.items?.length) {
        navigation.current.navigate({ page: "checkout", checkoutItem: item }, { replace: true });
      }
      sessionStorage.removeItem(PENDING_CHECKOUT_KEY);
    } catch (error) {
      console.error("Unable to restore the pending checkout item.", error);
      sessionStorage.removeItem(PENDING_CHECKOUT_KEY);
    }
  };
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    supabase.auth
      .getSession()
      .then(({ data }) => {
        const sessionUser = data.session?.user || null;
        setUser(sessionUser);
        if (sessionUser) restorePendingCheckout();
      })
      .catch((error) => {
        console.error("Unable to restore the Supabase session.", error);
      })
      .finally(() => setAuthLoading(false));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (session?.user) restorePendingCheckout();
      setAuthLoading(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!supabase || !user) {
      setCustomerProfile(null);
      return;
    }
    let active = true;
    supabase
      .from("customers")
      .select("id,full_name,email,phone,address_line1,address_line2,city,state,postal_code")
      .eq("auth_user_id", user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) console.error("Unable to load the saved customer profile.", error);
        if (active) setCustomerProfile(data || null);
      });
    return () => {
      active = false;
    };
  }, [user]);
  useEffect(() => {
    if (!cashfreeReturn || cashfreeReturn.status !== "verifying" || authLoading) return;
    let active = true;
    const verifyPayment = async () => {
      try {
        if (!supabase)
          throw new Error(
            "Payment verification is unavailable. Contact the atelier with your Cashfree order reference.",
          );
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session?.access_token) throw new Error("Sign in again to verify this payment.");
        const response = await fetch("/api/payments/cashfree/verify-order", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ orderId: cashfreeReturn.orderId }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "We could not verify this payment yet.");
        if (!active) return;
        setCashfreeReturn({ ...result, orderId: cashfreeReturn.orderId });
        if (result.status === "paid") setCart([]);
      } catch (error) {
        if (active)
          setCashfreeReturn({
            orderId: cashfreeReturn.orderId,
            status: "error",
            message: error.message,
          });
      } finally {
        const cleanUrl = `${window.location.pathname}${window.location.hash}`;
        window.history.replaceState(window.history.state, "", cleanUrl);
      }
    };
    verifyPayment();
    return () => {
      active = false;
    };
  }, [authLoading, cashfreeReturn?.orderId, cashfreeReturn?.status]);
  const signInWithGoogle = async () => {
    if (!supabase) {
      setShowCartToast(true);
      console.error("Google sign-in requires Supabase browser credentials.");
      return;
    }
    if (checkoutItem) {
      sessionStorage.setItem(PENDING_CHECKOUT_KEY, JSON.stringify(checkoutItem));
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) {
      setShowCartToast(true);
      console.error("Google sign-in failed.", error);
    }
  };
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) console.error("Sign out failed.", error);
    else navigate("home");
  };
  const navigate = (next, product) => {
    navigation.current.navigate({ page: next, ...(product ? { productId: product.id } : {}) });
  };
  const goShop = (cat = "All pieces") =>
    navigation.current.navigate({ page: "shop", category: cat });
  const startCheckout = (items, fromBag = false) => {
    const error = cartAvailabilityError(items, productCatalog);
    if (error) return window.alert(error);
    const checkoutItems = items.map((item) => {
      const catalogItem = productCatalog.find((product) => product.id === item.id);
      return {
        ...(catalogItem || {}),
        ...item,
        image: orderItemImage(catalogItem || item, item),
        quantity: item.quantity || 1,
      };
    });
    trackMetaEvent("InitiateCheckout", {
      content_ids: checkoutItems.map((item) => String(item.id)),
      contents: checkoutItems.map((item) => ({
        id: String(item.id),
        quantity: item.quantity || 1,
      })),
      num_items: checkoutItems.reduce((total, item) => total + (item.quantity || 1), 0),
      value: checkoutItems.reduce(
        (total, item) => total + Number(item.price || 0) * (item.quantity || 1),
        0,
      ),
      currency: "INR",
    });
    navigation.current.navigate({
      page: "checkout",
      checkoutItem: { items: checkoutItems },
      checkoutFromBag: fromBag,
    });
  };
  const buyNow = (product) => startCheckout([product]);
  const checkoutCart = () => startCheckout(cart, true);
  const returnToCart = () => navigation.current.back({ page: "home", bagOpen: checkoutFromBag });
  const openBag = () => navigation.current.navigate({ ...routeSnapshot.current, bagOpen: true });
  const closeBag = () => navigation.current.back({ ...routeSnapshot.current, bagOpen: false });
  const addToCart = (product) => {
    const error = cartAvailabilityError([...cart, product], productCatalog);
    if (error) return window.alert(error);
    trackMetaEvent("AddToCart", {
      content_ids: [String(product.id)],
      content_name: product.name,
      content_type: "product",
      value: Number(product.price || 0) * (product.quantity || 1),
      currency: "INR",
    });
    setCart((old) => {
      const match = old.findIndex(
        (item) =>
          item.id === product.id &&
          item.size === product.size &&
          item.color === product.color &&
          item.personalization === product.personalization,
      );
      if (match < 0)
        return [
          ...old,
          { ...product, image: orderItemImage(product), quantity: product.quantity || 1 },
        ];
      return old.map((item, index) =>
        index === match
          ? { ...item, quantity: (item.quantity || 1) + (product.quantity || 1) }
          : item,
      );
    });
    openBag();
  };
  const toggleWishlist = (product) =>
    setWishlistIds((current) =>
      current.includes(Number(product.id))
        ? current.filter((id) => id !== Number(product.id))
        : [...current, Number(product.id)],
    );
  const isWishlisted = (id) => wishlistIds.includes(Number(id));
  const storefrontCatalog = catalogLoading ? [] : activeCatalogProducts(productCatalog);
  const storefrontSelectedProduct = storefrontCatalog.find(
    (product) => product.id === selectedProduct?.id,
  );
  const wishlistProducts = storefrontCatalog.filter((product) => isWishlisted(product.id));
  const checkoutAvailabilityError =
    checkoutItem && !catalogLoading
      ? cartAvailabilityError(checkoutItem.items || [checkoutItem], productCatalog)
      : "";
  useEffect(() => {
    localStorage.setItem("atelier-wishlist", JSON.stringify(wishlistIds));
  }, [wishlistIds]);
  const removeFromCart = (index) =>
    setCart((old) => old.filter((_, itemIndex) => itemIndex !== index));
  const changeCartQuantity = (index, delta) =>
    setCart((old) => {
      const updated = old.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, quantity: Math.max(1, (item.quantity || 1) + delta) }
          : item,
      );
      const error = cartAvailabilityError(updated, productCatalog);
      if (error) {
        window.alert(error);
        return old;
      }
      return updated;
    });
  const handleAdminProductsChange = useCallback((updated) => {
    setProductCatalog(updated);
    setSelectedProduct((current) => updated.find((product) => product.id === current?.id) || null);
    setCart((current) =>
      current.filter((item) => updated.some((product) => product.id === item.id)),
    );
  }, []);
  if (adminMode)
    return (
      <Suspense
        fallback={
          <main className="section-wrap" role="status">
            Loading admin…
          </main>
        }
      >
        <AdminPanel
          products={productCatalog}
          onProductsChange={handleAdminProductsChange}
          onExit={() => {
            navigation.current.navigate({ page: "home" }, { replace: true });
          }}
        />
      </Suspense>
    );
  return (
    <>
      <Header
        page={page}
        navigate={navigate}
        goShop={goShop}
        cartCount={cart.reduce((n, p) => n + (p.quantity || 1), 0)}
        wishlistCount={wishlistIds.length}
        search={search}
        setSearch={setSearch}
        onBag={openBag}
        onWishlist={() => navigate("wishlist")}
        user={user}
      />
      {catalogError && (
        <p className="section-wrap" role="alert">
          {catalogError}
        </p>
      )}
      <Suspense
        fallback={
          <main className="section-wrap" style={{ minHeight: "100vh" }} role="status">
            Loading page…
          </main>
        }
      >
        {cashfreeReturn ? (
          <main className="checkout-page">
            <section className="checkout-success" aria-live="polite">
              <span>
                {cashfreeReturn.status === "paid" ? <Check size={23} /> : <ShieldCheck size={22} />}
              </span>
              <h2>
                {cashfreeReturn.status === "paid"
                  ? "Payment confirmed"
                  : cashfreeReturn.status === "verifying"
                    ? "Verifying your payment"
                    : cashfreeReturn.status === "pending"
                      ? "Payment is processing"
                      : "Payment needs confirmation"}
              </h2>
              <p>
                {cashfreeReturn.status === "paid"
                  ? "Cashfree confirmed your payment. Your order is now being prepared."
                  : cashfreeReturn.status === "verifying"
                    ? "We’re checking your payment securely with Cashfree."
                    : cashfreeReturn.status === "pending"
                      ? "Cashfree has not confirmed the payment yet. Check again shortly."
                      : cashfreeReturn.message ||
                        "If your account was charged, please contact the atelier with this order reference."}
              </p>
              <small>Order reference: {cashfreeReturn.orderId}</small>
              {cashfreeReturn.status !== "paid" && (
                <button
                  className="checkout-back-link"
                  type="button"
                  onClick={() =>
                    setCashfreeReturn((current) => ({
                      ...current,
                      status: "verifying",
                      message: "",
                    }))
                  }
                >
                  Check payment status
                </button>
              )}
              <button
                className="story-cta checkout-submit"
                type="button"
                onClick={() => {
                  setCashfreeReturn(null);
                  navigate("home");
                }}
              >
                Continue shopping <ArrowRight size={15} />
              </button>
            </section>
          </main>
        ) : (
          <>
            {page === "home" && <HomeCouponPopup />}
            {page === "home" && (
              <Home
                navigate={navigate}
                loading={catalogLoading}
                onOpen={(p) => navigate("product", p)}
                onAdd={addToCart}
                onBuyNow={buyNow}
                goShop={goShop}
                search={search}
                productCatalog={storefrontCatalog}
                isWishlisted={isWishlisted}
                onToggleWishlist={toggleWishlist}
              />
            )}
            {page === "story" && <OurStory goShop={goShop} />}
            {page === "contact" && <ContactUs contact={SOCIAL} />}
            {page === "shop" && (
              <Shop
                onHome={() => navigate("home")}
                loading={catalogLoading}
                onOpen={(p) => navigate("product", p)}
                onAdd={addToCart}
                onBuyNow={buyNow}
                search={search}
                category={category}
                setCategory={goShop}
                productCatalog={storefrontCatalog}
                categories={shopCategories}
                isWishlisted={isWishlisted}
                onToggleWishlist={toggleWishlist}
              />
            )}
            {page === "product" && (catalogLoading || !storefrontSelectedProduct) && (
              <main
                className="section-wrap empty-state"
                style={catalogLoading ? { minHeight: "100vh" } : undefined}
              >
                <p>
                  {catalogLoading
                    ? "Checking product availability…"
                    : catalogError || "This product is no longer available."}
                </p>
                {!catalogLoading && (
                  <button className="btn primary" onClick={() => goShop()}>
                    Browse products
                  </button>
                )}
              </main>
            )}
            {page === "product" && storefrontSelectedProduct && !catalogLoading && (
              <ProductDetail
                key={storefrontSelectedProduct.id}
                product={storefrontSelectedProduct}
                onAdd={addToCart}
                onBuyNow={buyNow}
                navigate={navigate}
                goShop={goShop}
                productCatalog={storefrontCatalog}
                isWishlisted={isWishlisted}
                onToggleWishlist={toggleWishlist}
              />
            )}
            {page === "wishlist" && !catalogLoading && (
              <Wishlist
                products={wishlistProducts}
                onOpen={(p) => navigate("product", p)}
                onAdd={addToCart}
                isWishlisted={isWishlisted}
                onToggleWishlist={toggleWishlist}
                onShop={() => goShop()}
              />
            )}
            {page === "account" &&
              (user ? (
                <CustomerAccount
                  user={user}
                  customerProfile={customerProfile}
                  productCatalog={productCatalog}
                  onSignOut={signOut}
                  onShop={() => goShop()}
                />
              ) : (
                <main className="account-signin-page">
                  <GoogleSignInScreen onGoogleSignIn={signInWithGoogle} />
                </main>
              ))}
            {page === "checkout" && checkoutItem && catalogLoading && (
              <main className="section-wrap" role="status">
                Checking product availability…
              </main>
            )}
            {page === "checkout" && checkoutItem && checkoutAvailabilityError && (
              <main className="section-wrap empty-state" role="alert">
                <p>{checkoutAvailabilityError}</p>
                <button className="btn primary" onClick={() => goShop()}>
                  Return to the shop
                </button>
              </main>
            )}
            {page === "checkout" &&
              checkoutItem &&
              !catalogLoading &&
              !checkoutAvailabilityError && (
                <Checkout
                  item={checkoutItem}
                  user={user}
                  customerProfile={customerProfile}
                  authLoading={authLoading}
                  onBackToCart={returnToCart}
                  onPlaceOrder={async (details, coupon) => {
                    if (!supabase)
                      return {
                        error: "Online payment is unavailable because Supabase is not configured.",
                      };
                    const {
                      data: { session },
                    } = await supabase.auth.getSession();
                    if (!session?.access_token)
                      return {
                        error: "Your sign-in has expired. Sign in again to continue with payment.",
                      };
                    const response = await fetch("/api/payments/cashfree/create-order", {
                      method: "POST",
                      headers: {
                        "content-type": "application/json",
                        authorization: `Bearer ${session.access_token}`,
                      },
                      body: JSON.stringify({
                        details,
                        coupon,
                        items: (checkoutItem.items || [checkoutItem]).map((product) => ({
                          product_id: product.id,
                          quantity: product.quantity || 1,
                          size: product.size || null,
                          color: product.color || null,
                          personalization: product.personalization || null,
                        })),
                      }),
                    });
                    const result = await response.json().catch(() => ({}));
                    return response.ok
                      ? result
                      : {
                          error:
                            result.error ||
                            "Cashfree could not start the payment. Please try again.",
                        };
                  }}
                  onGoogleSignIn={signInWithGoogle}
                />
              )}
            {bagOpen && (
              <>
                <button
                  className="cart-backdrop"
                  aria-label="Close shopping bag"
                  onClick={closeBag}
                />
                <CartDrawer
                  cart={cart}
                  onClose={closeBag}
                  onRemove={removeFromCart}
                  onQuantityChange={changeCartQuantity}
                  onCheckout={checkoutCart}
                />
              </>
            )}
          </>
        )}
      </Suspense>
      <Footer goShop={goShop} navigate={navigate} />
      <FloatingSocials />
    </>
  );
}
