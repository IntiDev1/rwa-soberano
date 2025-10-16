// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script} from "forge-std/Script.sol";
import {console} from "forge-std/console.sol";
import {RWASovereingRollup} from "../src/RWASovereingRollup.sol";

contract DeployRollupScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");

        vm.startBroadcast(deployerPrivateKey);

        RWASovereingRollup rollup = new RWASovereingRollup();

        vm.stopBroadcast();

        console.log("RWASovereingRollup deployed at:", address(rollup));
        console.log(
            "DocumentRegistry deployed at:",
            address(rollup.documentRegistry())
        );
        console.log(" Fase 2 - Rollup Soberano desplegado exitosamente!");
        console.log(" DocumentRegistry:", address(rollup.documentRegistry()));
        console.log(" Integration Celestia DA: Simulada");
    }
}
