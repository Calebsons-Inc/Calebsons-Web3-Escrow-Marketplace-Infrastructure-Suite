"use client";

import {
  RainbowKitProvider,
  connectorsForWallets,
  darkTheme,
  getDefaultConfig,
  lightTheme,
} from "@rainbow-me/rainbowkit";
import { injectedWallet } from "@rainbow-me/rainbowkit/wallets";
import "@rainbow-me/rainbowkit/styles.css";
import { WagmiProvider, createConfig, http } from "wagmi";
import { mainnet, sepolia, hardhat } from "wagmi/chains";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { ThemeProvider, useTheme } from "@/components/ThemeProvider";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;
const hasValidProjectId = Boolean(projectId && projectId !== "demo-project-id");

const config = hasValidProjectId
  ? getDefaultConfig({
      appName: "Calebsons Web3 Escrow Marketplace",
      projectId: projectId!,
      chains: [mainnet, sepolia, hardhat],
      ssr: true,
    })
  : createConfig({
      connectors: connectorsForWallets(
        [{ groupName: "Browser Wallets", wallets: [injectedWallet] }],
        {
          appName: "Calebsons Web3 Escrow Marketplace",
          projectId: "local-only",
        }
      ),
      chains: [mainnet, sepolia, hardhat],
      transports: {
        [mainnet.id]: http(),
        [sepolia.id]: http(),
        [hardhat.id]: http(
          process.env.NEXT_PUBLIC_RPC_URL || "http://127.0.0.1:8545"
        ),
      },
      ssr: true,
    });

const queryClient = new QueryClient();

function RainbowKitThemed({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const rkTheme =
    theme === "dark"
      ? darkTheme({
          accentColor: "#6e59ec",
          accentColorForeground: "#ffffff",
          borderRadius: "large",
        })
      : lightTheme({
          accentColor: "#5b43de",
          accentColorForeground: "#ffffff",
          borderRadius: "large",
        });

  return <RainbowKitProvider theme={rkTheme}>{children}</RainbowKitProvider>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <WagmiProvider config={config}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitThemed>{children}</RainbowKitThemed>
        </QueryClientProvider>
      </WagmiProvider>
    </ThemeProvider>
  );
}
