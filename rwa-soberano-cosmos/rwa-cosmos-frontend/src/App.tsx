// src/App.tsx - ESTE ES EL ARCHIVO PRINCIPAL QUE DEBES USAR
import React from 'react';
import { ChainProvider } from '@cosmos-kit/react';
import { chains, allWallets } from './config/cosmos';
import CosmosRWAInterface from './components/CosmosRWAInterface';
import './App.css';

function App() {
  return (
    <ChainProvider
      chains={chains}
      assetLists={[]}
      wallets={allWallets}
      throwErrors={false}
      walletConnectOptions={{
        signClient: {
          projectId: 'demo-project-id', // Para testing, reemplazar con un Project ID válido de WalletConnect
        },
      }}
      endpointOptions={{
        endpoints: {
          celestiatestnet: {
            rpc: ['https://rpc-mocha.pops.one'],
            rest: ['https://api-mocha.pops.one'],
          },
        },
      }}
      signerOptions={{
        signingStargate: () => ({
          // Configuración adicional para Stargate client si es necesaria
        }),
      }}
    >
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <header className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              🏛️ RWA Sovereign - Cosmos Edition
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Tokenización de Activos Reales en la red Celestia Mocha Testnet
            </p>
            <div className="mt-4 flex justify-center items-center space-x-4 text-sm text-gray-400">
              <span className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                Conectado a Celestia Mocha
              </span>
              <span>•</span>
              <span>🪶 Leap & 🔷 Keplr Support</span>
            </div>
          </header>

          {/* Componente Principal */}
          <main>
            <CosmosRWAInterface />
          </main>

          {/* Footer */}
          <footer className="mt-16 text-center text-gray-500 text-sm">
            <p>
              Built with ❤️ for the Celestia ecosystem •{' '}
              <a 
                href="https://celestia.org" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300"
              >
                Learn about Celestia
              </a>
            </p>
          </footer>
        </div>
      </div>
    </ChainProvider>
  );
}

export default App;