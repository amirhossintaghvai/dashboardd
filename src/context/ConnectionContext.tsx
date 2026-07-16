import { createContext, useContext, useState, type ReactNode } from "react";

type ConnectionContextType = {
  isTelegramConnected: boolean;
  setIsTelegramConnected: (value: boolean) => void;
  isInstagramConnected: boolean;
  setIsInstagramConnected: (value: boolean) => void;
  isWebsiteConnected: boolean;
  setIsWebsiteConnected: (value: boolean) => void;
};

const ConnectionContext = createContext<ConnectionContextType | undefined>(undefined);

export const ConnectionProvider = ({ children }: { children: ReactNode }) => {
  const [isTelegramConnected, setIsTelegramConnected] = useState(false);
  const [isInstagramConnected, setIsInstagramConnected] = useState(false);
  const [isWebsiteConnected, setIsWebsiteConnected] = useState(false);

  return (
    <ConnectionContext.Provider
      value={{
        isTelegramConnected,
        setIsTelegramConnected,
        isInstagramConnected,
        setIsInstagramConnected,
        isWebsiteConnected,
        setIsWebsiteConnected,
      }}
    >
      {children}
    </ConnectionContext.Provider>
  );
};

export const useConnection = () => {
  const context = useContext(ConnectionContext);
  if (!context)
    throw new Error("ارور داری");
  return context;
};