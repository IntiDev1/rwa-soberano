// src/components/CosmosRWAInterface.tsx
import React, { useState, useEffect } from 'react';
import { useChain, useWallet } from '@cosmos-kit/react';
import { SigningStargateClient } from '@cosmjs/stargate';

interface TransactionResult {
  success: boolean;
  hash?: string;
  message: string;
}

const CosmosRWAInterface: React.FC = () => {
  const { 
    address, 
    connect, 
    disconnect, 
    status, 
    getSigningStargateClient,
    chain 
  } = useChain('celestiatestnet');

  
  const [client, setClient] = useState<SigningStargateClient | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [txResult, setTxResult] = useState<TransactionResult | null>(null);

  // Efecto para inicializar el cliente cuando se conecta
  useEffect(() => {
    const initializeClient = async () => {
      if (status === 'Connected' && address) {
        try {
          setIsLoading(true);
          const signingClient = await getSigningStargateClient();
          setClient(signingClient as any);
          console.log('✅ Signing client initialized');
        } catch (error) {
          console.error('❌ Failed to initialize signing client:', error);
          setTxResult({
            success: false,
            message: 'Error al inicializar el cliente de firma'
          });
        } finally {
          setIsLoading(false);
        }
      } else {
        setClient(null);
      }
    };

    initializeClient();
  }, [status, address, getSigningStargateClient]);

  const handleConnect = async () => {
    try {
      setIsLoading(true);
      setTxResult(null);
      await connect();
    } catch (error) {
      console.error('❌ Connection error:', error);
      setTxResult({
        success: false,
        message: 'Error al conectar la wallet'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnect();
      setClient(null);
      setTxResult(null);
    } catch (error) {
      console.error('❌ Disconnection error:', error);
    }
  };

  // --- Funciones de Negocio RWA ---
  const registerDocument = async (documentContent: string) => {
    if (!client || !address) {
      setTxResult({
        success: false,
        message: 'Conecta tu wallet primero'
      });
      return;
    }

    try {
      setIsLoading(true);
      
      // Simular hash de documento para Celestia DA
      const documentHash = Buffer.from(documentContent).toString('hex');
      
      // Aquí iría la lógica real con CosmWasm
      // const msg = { 
      //   register_document: { 
      //     content_hash: documentHash,
      //     document_type: "legal",
      //     metadata: {} 
      //   } 
      // };
      // const result = await client.execute(address, contractAddress, msg, "auto");
      
      // Simulación de transacción exitosa
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setTxResult({
        success: true,
        hash: `CELESTIA_${Date.now()}`,
        message: `✅ Documento registrado en Celestia DA\nHash: ${documentHash.slice(0, 16)}...`
      });
      
      console.log('📄 Document hash for Celestia DA:', documentHash);
      
    } catch (error) {
      console.error('❌ Error registering document:', error);
      setTxResult({
        success: false,
        message: 'Error al registrar documento'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const mintAssetToken = async (tokenId: string, metadata: string) => {
    if (!client || !address) {
      setTxResult({
        success: false,
        message: 'Conecta tu wallet primero'
      });
      return;
    }

    try {
      setIsLoading(true);
      
      // Simular minting de token RWA
      // const msg = { 
      //   mint: { 
      //     token_id: tokenId,
      //     owner: address,
      //     token_uri: metadata,
      //     properties: {
      //       asset_type: "real_estate",
      //       valuation: "1000000",
      //       currency: "USD"
      //     }
      //   } 
      // };
      // const result = await client.execute(address, nftContract, msg, "auto");
      
      // Simulación
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setTxResult({
        success: true,
        hash: `RWA_${tokenId}_${Date.now()}`,
        message: `🎫 Token RWA-${tokenId} creado exitosamente`
      });
      
      console.log('✅ Asset token minted:', { tokenId, metadata, address });
      
    } catch (error) {
      console.error('❌ Error minting token:', error);
      setTxResult({
        success: false,
        message: 'Error al crear el token del activo'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Estados de UI
  const isConnecting = status === 'Connecting' || isLoading;
  const isConnected = status === 'Connected';
  const hasError = status === 'Error';

  // --- Renderizado ---
  if (!isConnected) {
    return (
      <div className="cosmos-connect p-8 max-w-md mx-auto text-center border-2 border-gray-700 rounded-2xl bg-gray-900/50 backdrop-blur-sm text-white shadow-2xl">
        <div className="mb-6">
          <div className="text-4xl mb-4">🌌</div>
          <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Conectar Wallet Cosmos
          </h2>
          <p className="text-gray-300 mb-6">
            Conecta tu wallet Leap o Keplr para gestionar activos RWA en Celestia
          </p>
        </div>

        <button
          onClick={handleConnect}
          disabled={isConnecting}
          className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isConnecting ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Conectando...
            </div>
          ) : (
            '🪶 Conectar Wallet'
          )}
        </button>

        {hasError && (
          <div className="mt-4 p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-300">
            Error de conexión. Asegúrate de tener Leap o Keplr instalado.
          </div>
        )}

        <div className="mt-6 p-4 bg-gray-800/50 rounded-lg">
          <p className="text-sm text-gray-400">
            <strong>🔗 Red:</strong> Celestia Mocha Testnet
          </p>
          <p className="text-sm text-gray-400">
            <strong>🪙 Moneda:</strong> TIA (testnet)
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="cosmos-interface text-white max-w-4xl mx-auto p-6 space-y-8">
      {/* Header con info de wallet */}
      <div className="wallet-info border border-gray-700 rounded-2xl p-6 bg-gray-900/50 backdrop-blur-sm">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold mb-2">✅ Wallet Conectada</h3>
            <p className="text-gray-300">
              <strong>👤 Usuario:</strong> {address || 'N/A'}
            </p>
            <p className="text-gray-300">
              <strong>📍 Dirección:</strong> {address}
            </p>
            <p className="text-gray-300">
              <strong>🌐 Red:</strong> Celestia Mocha Testnet
            </p>
          </div>
          <button
            onClick={handleDisconnect}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm font-medium transition-colors"
          >
            Desconectar
          </button>
        </div>
      </div>

      {/* Resultado de transacciones */}
      {txResult && (
        <div className={`p-4 rounded-xl border ${
          txResult.success 
            ? 'bg-green-500/20 border-green-500 text-green-300' 
            : 'bg-red-500/20 border-red-500 text-red-300'
        }`}>
          <div className="font-semibold">
            {txResult.success ? '✅ Éxito' : '❌ Error'}
          </div>
          <div className="text-sm mt-1 whitespace-pre-line">{txResult.message}</div>
          {txResult.hash && (
            <div className="text-xs mt-2 opacity-75">TX: {txResult.hash}</div>
          )}
        </div>
      )}

      {/* Acciones RWA */}
      <div className="cosmos-actions grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Registro de Documento */}
        <div className="action-card bg-gray-800/50 border border-gray-700 rounded-2xl p-6 backdrop-blur-sm hover:border-blue-500 transition-all duration-200">
          <div className="text-3xl mb-3">📄</div>
          <h4 className="text-lg font-semibold mb-3">Registrar Documento Legal</h4>
          <p className="text-gray-400 text-sm mb-4">
            Registra documentos legales en Celestia DA para verificación inmutable
          </p>
          <button
            onClick={() => registerDocument("Documento Legal RWA - Contrato de Propiedad v1.0")}
            disabled={isLoading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white rounded-xl font-medium transition-colors"
          >
            {isLoading ? '⏳ Procesando...' : '📝 Registrar en Celestia DA'}
          </button>
        </div>

        {/* Tokenización de Activo */}
        <div className="action-card bg-gray-800/50 border border-gray-700 rounded-2xl p-6 backdrop-blur-sm hover:border-green-500 transition-all duration-200">
          <div className="text-3xl mb-3">🎫</div>
          <h4 className="text-lg font-semibold mb-3">Tokenizar Activo RWA</h4>
          <p className="text-gray-400 text-sm mb-4">
            Crea tokens NFT que representen propiedad de activos reales
          </p>
          <button
            onClick={() => mintAssetToken("RWA-001", "ipfs://QmMetadata123/real_estate.json")}
            disabled={isLoading}
            className="w-full py-3 bg-green-600 hover:bg-green-500 disabled:bg-green-800 text-white rounded-xl font-medium transition-colors"
          >
            {isLoading ? '⏳ Creando...' : '🏠 Tokenizar Activo'}
          </button>
        </div>

        {/* Explorador */}
        <div className="action-card bg-gray-800/50 border border-gray-700 rounded-2xl p-6 backdrop-blur-sm hover:border-purple-500 transition-all duration-200">
          <div className="text-3xl mb-3">🌐</div>
          <h4 className="text-lg font-semibold mb-3">Verificar en Explorer</h4>
          <p className="text-gray-400 text-sm mb-4">
            Revisa tus transacciones y saldos en el explorador de Celestia
          </p>
          <a
            href={`https://testnet.mintscan.io/celestia-testnet/account/${address}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full py-3 bg-purple-600 hover:bg-purple-500 text-white text-center rounded-xl font-medium transition-colors"
          >
            🔍 Abrir Explorer
          </a>
        </div>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-white">Procesando transacción...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CosmosRWAInterface;