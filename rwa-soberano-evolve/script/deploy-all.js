import { ethers } from 'ethers';
import { execSync } from 'child_process';
import fs from 'fs';

async function main() {
    console.log(' Desplegando todos los contratos RWA...\n');

    // Configurar provider
    const rpcUrl = process.env.EVOLVE_RPC_URL || 'http://localhost:8545';
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

    console.log(' Conectado a:', rpcUrl);
    console.log(' Cuenta:', wallet.address);
    console.log(' Balance:', ethers.formatEther(await provider.getBalance(wallet.address)), 'ETH\n');

    // Compilar contratos primero
    console.log(' Compilando contratos...');
    try {
        execSync('forge build', { stdio: 'inherit' });
    } catch (error) {
        console.error(' Error compilando contratos:', error);
        process.exit(1);
    }

    // Cargar ABIs
    const contractABIs = {
        MockERC20: JSON.parse(fs.readFileSync('./out/MockERC20.sol/MockERC20.json', 'utf8')),
        AssetToken: JSON.parse(fs.readFileSync('./out/AssetToken.sol/AssetToken.json', 'utf8')),
        DocumentRegistry: JSON.parse(fs.readFileSync('./out/DocumentRegistry.sol/DocumentRegistry.json', 'utf8')),
        RWASovereignRollup: JSON.parse(fs.readFileSync('./out/RWASovereignRollup.sol/RWASovereignRollup.json', 'utf8')),
        RWAVault: JSON.parse(fs.readFileSync('./out/RWAVault.sol/RWAVault.json', 'utf8'))
    };

    const deployments = {};

    try {
        // 1. Desplegar MockERC20
        console.log('\n 1/5 Desplegando MockERC20...');
        const mockERC20Factory = new ethers.ContractFactory(
            contractABIs.MockERC20.abi,
            contractABIs.MockERC20.bytecode.object,
            wallet
        );
        const mockERC20 = await mockERC20Factory.deploy();
        await mockERC20.waitForDeployment();
        deployments.MockERC20 = await mockERC20.getAddress();
        console.log(' MockERC20:', deployments.MockERC20);

        // 2. Desplegar AssetToken (NFT)
        console.log('\n 2/5 Desplegando AssetToken...');
        const assetTokenFactory = new ethers.ContractFactory(
            contractABIs.AssetToken.abi,
            contractABIs.AssetToken.bytecode.object,
            wallet
        );
        const assetToken = await assetTokenFactory.deploy();
        await assetToken.waitForDeployment();
        deployments.AssetToken = await assetToken.getAddress();
        console.log(' AssetToken:', deployments.AssetToken);

        // 3. Desplegar DocumentRegistry
        console.log('\n 3/5 Desplegando DocumentRegistry...');
        const documentRegistryFactory = new ethers.ContractFactory(
            contractABIs.DocumentRegistry.abi,
            contractABIs.DocumentRegistry.bytecode.object,
            wallet
        );
        const documentRegistry = await documentRegistryFactory.deploy();
        await documentRegistry.waitForDeployment();
        deployments.DocumentRegistry = await documentRegistry.getAddress();
        console.log(' DocumentRegistry:', deployments.DocumentRegistry);

        // 4. Desplegar RWASovereignRollup
        console.log('\n 4/5 Desplegando RWASovereignRollup...');
        const rollupFactory = new ethers.ContractFactory(
            contractABIs.RWASovereignRollup.abi,
            contractABIs.RWASovereignRollup.bytecode.object,
            wallet
        );
        const rollup = await rollupFactory.deploy();
        await rollup.waitForDeployment();
        deployments.RWASovereignRollup = await rollup.getAddress();
        console.log(' RWASovereignRollup:', deployments.RWASovereignRollup);

        // 5. Desplegar RWAVault
        console.log('\n 5/5 Desplegando RWAVault...');
        const vaultFactory = new ethers.ContractFactory(
            contractABIs.RWAVault.abi,
            contractABIs.RWAVault.bytecode.object,
            wallet
        );
        const vault = await vaultFactory.deploy(deployments.MockERC20, deployments.AssetToken);
        await vault.waitForDeployment();
        deployments.RWAVault = await vault.getAddress();
        console.log(' RWAVault:', deployments.RWAVault);

        // Guardar configuración
        const config = {
            ...deployments,
            rpcUrl: rpcUrl,
            deployer: wallet.address,
            timestamp: new Date().toISOString()
        };

        fs.writeFileSync('./deployments.json', JSON.stringify(config, null, 2));
        fs.writeFileSync('../frontend/.env.local',
            `VITE_REGISTRY_ADDRESS=${deployments.DocumentRegistry}\n` +
            `VITE_VAULT_ADDRESS=${deployments.RWAVault}\n` +
            `VITE_EVOLVE_RPC_URL=${rpcUrl}\n`
        );

        console.log('\n ¡DESPLIEGUE EXITOSO!');
        console.log('=====================');
        console.log(' Direcciones de contratos:');
        Object.entries(deployments).forEach(([name, address]) => {
            console.log(`   ${name}: ${address}`);
        });
        console.log('\n Configuración guardada en:');
        console.log('   - deployments.json');
        console.log('   - ../frontend/.env.local');
        console.log('\n Para probar el frontend:');
        console.log('   cd ../frontend && npm run dev');

    } catch (error) {
        console.error(' Error en el despliegue:', error);
        process.exit(1);
    }
}

main();