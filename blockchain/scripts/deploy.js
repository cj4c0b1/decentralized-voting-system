import { ethers } from "ethers";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  // Connect to local Hardhat node
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  
  // Get the first account (default Hardhat account)
  const signer = await provider.getSigner(0);
  
  // Load contract artifact
  const artifactPath = path.join(__dirname, "../artifacts/contracts/Voting.sol/Voting.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  
  // Deploy contract
  const VotingFactory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, signer);
  const voting = await VotingFactory.deploy();
  
  await voting.waitForDeployment();
  
  const address = await voting.getAddress();
  console.log(`Voting deployed to ${address}`);
  
  // Save deployment info
  const deploymentInfo = {
    address: address,
    abi: artifact.abi,
    deployer: await signer.getAddress()
  };
  
  const deploymentPath = path.join(__dirname, "../deployment.json");
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
  console.log(`Deployment info saved to ${deploymentPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
