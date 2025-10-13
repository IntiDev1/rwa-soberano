# 🏦 RWA Soberano - Tokenización de Activos del Mundo Real en Evolve + Celestia

![Celestia](https://img.shields.io/badge/Celestia-Mocha_Testnet-blue)
![Evolve](https://img.shields.io/badge/Evolve-Rollup_Framework-green)
![Solidity](https://img.shields.io/badge/Solidity-0.8.24-brightgreen)
![React](https://img.shields.io/badge/React-18.2.0-61dafb)

Sistema completo de tokenización de Activos del Mundo Real (RWA) utilizando **Rollup Soberano** con **Evolve** y **Celestia DA**. Combina propiedad NFT, vault de rendimientos ERC-4626 y registro inmutable de documentos en la capa modular.

## 🌟 Características Principales

### 🔗 Integración Modular Completa
- **Evolve Rollup**: Ejecución soberana en rollup modular
- **Celestia DA**: Disponibilidad de datos garantizada
- **Mocha Testnet**: Despliegue en testnet real de Celestia

### 💼 Tokenización RWA Avanzada
- **AssetToken (ERC-721)**: NFT que representa el título de propiedad único del RWA
- **RWAVault (ERC-4626)**: Vault para gestión de rendimientos y fraccionalización
- **DocumentRegistry**: Registro inmutable de documentos legales con hashes en Celestia

### 🛡️ Seguridad y Transparencia
- **Ownable & Access Control**: Gestión de permisos descentralizada
- **Document Hashing**: Hashes SHA256 de documentos almacenados en Celestia
- **Auditoría On-Chain**: Verificación completa de procedencia de activos

## 🏗️ Arquitectura del Sistema
rwa-soberano/
├── 📄 rwa-soberano-evolve/ # Contratos Inteligentes (Foundry)
│ ├── 📂 src/
│ │ ├── AssetToken.sol # NFT de título de propiedad (ERC-721)
│ │ ├── RWAVault.sol # Vault de rendimientos (ERC-4626)
│ │ ├── DocumentRegistry.sol # Registro de documentos + Celestia DA
│ │ ├── RWASovereignRollup.sol # Contrato principal del rollup
│ │ └── MockERC20.sol # Token ERC20 para testing
│ ├── 📂 test/ # Tests exhaustivos (Foundry)
│ ├── 📂 script/ # Scripts de despliegue
│ └── 📂 out/ # ABIs generados
└── 🎨 frontend/ # DApp Interactiva (React + TypeScript)
├── 📂 src/
│ ├── 📂 abis/ # ABIs de contratos
│ ├── 📂 components/ # Componentes React
│ ├── 📂 config/ # Configuración Wagmi/Viem
│ └── 📄 RWAInterface.tsx # Interfaz principal
└── 📄 package.json

text

## ⚡ Instalación Rápida

### Prerrequisitos
- **Node.js** v18+ 
- **Foundry** (para contratos)
- **MetaMask** (para conexión wallet)

### 🛠️ Configuración Completa

```bash
# 1. Clonar repositorio
git clone https://github.com/tu-usuario/rwa-soberano.git
cd rwa-soberano

# 2. Configurar contratos
cd rwa-soberano-evolve
forge install
forge build

# 3. Configurar frontend
cd ../frontend
npm install

# 4. Desplegar contratos (en local)
cd ../rwa-soberano-evolve
export PRIVATE_KEY=tu_private_key_de_test
npm run deploy:local

# 5. Ejecutar frontend
cd ../frontend
npm run dev
```

## Uso de la Plataforma
1. Registro de Documento Legal
javascript
// Registrar hash de documento en Celestia DA
await registry.registerDocument(documentHash);
// → Hash publicado en Celestia DA para auditoría inmutable
2. Tokenización del Activo
javascript
// Comprar fracción del RWA
await vault.deposit(amount, receiver);
// → Recibe tokens de participación proporcionales
3. Verificación de Auditoría
javascript
// Verificar documento en Celestia
const documentRecord = await registry.getDocumentRecord(rwaId);
// → Hash verificable en block explorer de Celestia

🔧 Scripts Principales
```
Contratos (Foundry)
bash
forge build          # Compilar contratos
forge test           # Ejecutar tests
forge script script/Deploy.s.sol --broadcast  # Desplegar
Frontend (React)
bash
npm run dev          # Desarrollo
npm run build        # Build producción
npm run preview      # Preview build
Integración
bash
npm run deploy:local     # Despliegue local
npm run integrate:evolve # Integración con Evolve
```

🌐 Configuración de Redes
Evolve Localnet
javascript
Chain ID: 31337
RPC URL: http://localhost:8545
Celestia Mocha Testnet
javascript
Chain ID: 200101
RPC URL: https://rpc-mocha.pops.one/
Explorer: https://celestia-mocha.blockscout.com/
📊 Funcionalidades Demostradas
✅ Para Hackathon Celestia
Integración Evolve: Rollup soberano funcionando

Celestia DA: Hashes de documentos en capa de datos

Mocha Testnet: Despliegue en testnet real

Rollkit: Framework de rollup modular

✅ Tokenización RWA
NFT de Propiedad: Título único del activo

Vault ERC-4626: Gestión de rendimientos

Documentos Legales: Registro inmutable

Auditoría On-Chain: Verificación completa

🧪 Testing
bash
# Tests de contratos
cd rwa-soberano-evolve
forge test -vvv

# Tests de integración
npm run test:integration
🔒 Seguridad
✅ Contratos auditables con Foundry

✅ Ownable para funciones críticas

✅ Validación exhaustiva de parámetros

✅ Eventos para tracking completo

🤝 Contribución
Fork el proyecto

Crea tu feature branch (git checkout -b feature/AmazingFeature)

Commit tus cambios (git commit -m 'Add AmazingFeature')

Push al branch (git push origin feature/AmazingFeature)

Abre un Pull Request

📄 Licencia
Distribuido bajo licencia MIT. Ver LICENSE para más información.

👥 Equipo
Desarrollado por equipo de la hackathon de Evolve + Rollkit + Celestia.

🔗 Enlaces Importantes

Documentación Celestia

Evolve Framework

Rollkit Documentation

