// src/config/cosmos.ts - CONFIGURACIÓN DE LA CADENA Y BILLETERAS
import { wallets as leapWallets } from "@cosmos-kit/leap-extension";
import { wallets as keplrWallets } from "@cosmos-kit/keplr-extension";

export const celestiaMochaConfig = {
  chain_name: "celestiatestnet",
  chain_id: "mocha",
  pretty_name: "Celestia Mocha Testnet",
  network_type: "testnet",
  status: "live",
  slip44: 118,
  bech32_prefix: "celestia",
  chain_type: "cosmos",

  apis: {
    rpc: [
      {
        address: "https://rpc-mocha.pops.one",
        provider: "Celestia Foundation",
      },
    ],
    rest: [
      {
        address: "https://api-mocha.pops.one",
        provider: "Celestia Foundation",
      },
    ],
  },

  fees: {
    fee_tokens: [
      {
        denom: "utia",
        fixed_min_gas_price: 0.1,
        low_gas_price: 0.1,
        average_gas_price: 0.2,
        high_gas_price: 0.4,
      },
    ],
  },

  staking: {
    staking_tokens: [
      {
        denom: "utia",
      },
    ],
  },

  explorers: [
    {
      kind: "MintScan",
      url: "https://testnet.mintscan.io/celestia-testnet",
      tx_page: "https://testnet.mintscan.io/celestia-testnet/txs/${txHash}",
    },
  ],
};

// Usar 'as any' para evitar problemas de tipos
export const chains = [celestiaMochaConfig] as any[];
export const allWallets = [...leapWallets, ...keplrWallets];
