import React, { useState } from "react";
import { AddtoCheckoutContext, type Subscription } from "./AddtoCheckoutContext";

type AddtoCheckoutProviderProps = {
  children: React.ReactNode;
};

export function AddtoCheckoutProvider({ children }: AddtoCheckoutProviderProps) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);

  const addSubscription = (sub: Subscription) => {
    setSubscriptions([sub]);
  };

  return (
    <AddtoCheckoutContext.Provider value={{ subscriptions, addSubscription }}>
      {children}
    </AddtoCheckoutContext.Provider>
  );
}