"use client";

import { useEffect } from "react";
import { useCart } from "./cart-context";

/** Empties the cart once a payment has been confirmed by the provider. */
export function ClearCartOnSuccess() {
  const { clear, ready } = useCart();
  useEffect(() => {
    if (ready) clear();
  }, [ready, clear]);
  return null;
}
