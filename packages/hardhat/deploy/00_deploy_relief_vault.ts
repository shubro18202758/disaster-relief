import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

/**
 * Deploys the ReliefVault contract using the deployer account
 *
 * @param hre HardhatRuntimeEnvironment object.
 */
const deployReliefVault: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  // Time-lock delay: 0 seconds for TESTING (immediate unlock)
  // In production, use 3600 (1 hour), 86400 (1 day) or 604800 (1 week)
  const VESTING_DELAY_SECONDS = 0; // Immediate unlock for testing

  await deploy("ReliefVault", {
    from: deployer,
    // Contract constructor arguments
    args: [VESTING_DELAY_SECONDS],
    log: true,
    // autoMine: can be passed to the deploy function to make the deployment process faster on local networks by
    // automatically mining the contract deployment transaction. There is no effect on live networks.
    autoMine: true,
  });

  // Get the deployed contract to interact with it after deploying
  const reliefVault = await hre.ethers.getContract<Contract>("ReliefVault", deployer);
  console.log("👋 ReliefVault deployed!");
  console.log("📦 Contract address:", await reliefVault.getAddress());
  console.log("👤 Admin address:", deployer);
  console.log("⏰ Vesting delay:", VESTING_DELAY_SECONDS, "seconds (1 hour)");
  const vestingTime = await reliefVault.vestingStartTime();
  console.log("🔓 Funds will unlock at:", new Date(Number(vestingTime) * 1000).toLocaleString());
  console.log("💰 Initial balance:", await reliefVault.getBalance(), "wei");
};

export default deployReliefVault;

// Tags are useful if you have multiple deploy files and only want to run one of them.
// e.g. yarn deploy --tags ReliefVault
deployReliefVault.tags = ["ReliefVault"];
