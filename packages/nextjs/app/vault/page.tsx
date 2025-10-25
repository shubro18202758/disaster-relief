"use client";

import { useState } from "react";
import type { NextPage } from "next";
import { formatEther, parseEther } from "viem";
import { useAccount } from "wagmi";
import {
  BanknotesIcon,
  CheckCircleIcon,
  ClockIcon,
  HeartIcon,
  LockClosedIcon,
  LockOpenIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { Address } from "~~/components/scaffold-eth";
import { useScaffoldEventHistory, useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

const Home: NextPage = () => {
  const { address: connectedAddress } = useAccount();
  
  // Form states
  const [donationAmount, setDonationAmount] = useState("");
  const [recipientAddress, setRecipientAddress] = useState("");
  const [trancheAmount, setTrancheAmount] = useState("");
  const [releaseRecipient, setReleaseRecipient] = useState("");
  
  // Read contract data
  const { data: admin } = useScaffoldReadContract({
    contractName: "ReliefVault",
    functionName: "admin",
  });
  
  const { data: balance } = useScaffoldReadContract({
    contractName: "ReliefVault",
    functionName: "getBalance",
  });
  
  const { data: totalDeposited } = useScaffoldReadContract({
    contractName: "ReliefVault",
    functionName: "totalDeposited",
  });
  
  const { data: timeUntilVesting } = useScaffoldReadContract({
    contractName: "ReliefVault",
    functionName: "timeUntilVesting",
  });
  
  const { data: isLocked } = useScaffoldReadContract({
    contractName: "ReliefVault",
    functionName: "isLocked",
  });
  
  const { data: emergencyLocked } = useScaffoldReadContract({
    contractName: "ReliefVault",
    functionName: "emergencyLocked",
  });
  
  const { data: isWhitelisted } = useScaffoldReadContract({
    contractName: "ReliefVault",
    functionName: "whitelisted",
    args: [recipientAddress as `0x${string}`],
  });
  
  const { data: withdrawnAmount } = useScaffoldReadContract({
    contractName: "ReliefVault",
    functionName: "getWithdrawnAmount",
    args: [releaseRecipient as `0x${string}`],
  });
  
  // Write contract functions
  const { writeContractAsync: deposit, isPending: isDepositing } = useScaffoldWriteContract("ReliefVault");
  const { writeContractAsync: addRecipient, isPending: isAddingRecipient } =
    useScaffoldWriteContract("ReliefVault");
  const { writeContractAsync: removeRecipient, isPending: isRemovingRecipient } =
    useScaffoldWriteContract("ReliefVault");
  const { writeContractAsync: releaseTranche, isPending: isReleasingTranche } =
    useScaffoldWriteContract("ReliefVault");
  const { writeContractAsync: toggleEmergencyLock, isPending: isTogglingLock } =
    useScaffoldWriteContract("ReliefVault");
  
  // Get event history for transparency
  const { data: depositEvents } = useScaffoldEventHistory({
    contractName: "ReliefVault",
    eventName: "FundsDeposited",
    fromBlock: 0n,
  });
  
  const { data: trancheEvents } = useScaffoldEventHistory({
    contractName: "ReliefVault",
    eventName: "TrancheReleased",
    fromBlock: 0n,
  });
  
  const isAdmin = connectedAddress?.toLowerCase() === admin?.toLowerCase();
  
  // Format time remaining
  const formatTimeRemaining = (seconds: bigint | undefined) => {
    if (!seconds || seconds === 0n) return "Unlocked";
    const hrs = Number(seconds) / 3600;
    const mins = (Number(seconds) % 3600) / 60;
    return `${Math.floor(hrs)}h ${Math.floor(mins)}m`;
  };

  const handleDonate = async () => {
    if (!donationAmount || parseFloat(donationAmount) <= 0) {
      alert("Please enter a valid donation amount");
      return;
    }
    
    try {
      await deposit({
        functionName: "deposit",
        value: parseEther(donationAmount),
      });
      alert("✅ Donation successful! Thank you for your contribution.");
      setDonationAmount("");
    } catch (error: any) {
      console.error("Error donating:", error);
      alert(`❌ Error: ${error.message || "Failed to donate"}`);
    }
  };

  const handleAddRecipient = async () => {
    if (!recipientAddress || !recipientAddress.startsWith("0x")) {
      alert("Please enter a valid recipient address");
      return;
    }
    
    try {
      await addRecipient({
        functionName: "addRecipient",
        args: [recipientAddress as `0x${string}`],
      });
      alert("✅ Recipient added to whitelist!");
      setRecipientAddress("");
    } catch (error: any) {
      console.error("Error adding recipient:", error);
      alert(`❌ Error: ${error.message || "Failed to add recipient"}`);
    }
  };

  const handleRemoveRecipient = async () => {
    if (!recipientAddress || !recipientAddress.startsWith("0x")) {
      alert("Please enter a valid recipient address");
      return;
    }
    
    try {
      await removeRecipient({
        functionName: "removeRecipient",
        args: [recipientAddress as `0x${string}`],
      });
      alert("✅ Recipient removed from whitelist!");
      setRecipientAddress("");
    } catch (error: any) {
      console.error("Error removing recipient:", error);
      alert(`❌ Error: ${error.message || "Failed to remove recipient"}`);
    }
  };

  const handleReleaseTranche = async () => {
    if (!releaseRecipient || !releaseRecipient.startsWith("0x")) {
      alert("Please enter a valid recipient address");
      return;
    }
    if (!trancheAmount || parseFloat(trancheAmount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }
    
    try {
      await releaseTranche({
        functionName: "releaseTranche",
        args: [releaseRecipient as `0x${string}`, parseEther(trancheAmount)],
      });
      alert("✅ Tranche released successfully!");
      setReleaseRecipient("");
      setTrancheAmount("");
    } catch (error: any) {
      console.error("Error releasing tranche:", error);
      alert(`❌ Error: ${error.message || "Failed to release tranche"}`);
    }
  };

  const handleToggleLock = async () => {
    try {
      await toggleEmergencyLock({
        functionName: "toggleEmergencyLock",
      });
      alert(`✅ Vault ${emergencyLocked ? "unlocked" : "locked"} successfully!`);
    } catch (error: any) {
      console.error("Error toggling lock:", error);
      alert(`❌ Error: ${error.message || "Failed to toggle lock"}`);
    }
  };

  return (
    <>
      {/* Background Image with Overlay */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: 'url(/disaster-background.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }}
      >
        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-black/70"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex items-center flex-col flex-grow pt-10">
        {/* Header */}
        <div className="px-5 w-full">
          <div className="flex justify-center items-center gap-4 flex-col sm:flex-row">
            <HeartIcon className="h-12 w-12 text-error drop-shadow-lg" />
            <h1 className="text-center">
              <span className="block text-4xl font-bold text-white drop-shadow-lg">Relief-Vault</span>
              <span className="block text-xl mt-2 text-gray-200 drop-shadow-md">
                Transparent Disaster Relief Fund Management
              </span>
            </h1>
          </div>
          
          <div className="flex justify-center items-center space-x-2 flex-col mt-6">
            <p className="my-2 font-medium">Connected Address:</p>
            <Address address={connectedAddress} />
            {isAdmin && (
              <div className="badge badge-error gap-2 mt-2">
                <ShieldCheckIcon className="h-4 w-4" />
                Admin
              </div>
            )}
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8 max-w-6xl mx-auto">
            <div className="stat bg-base-200/80 backdrop-blur-md rounded-lg border border-base-300">
              <div className="stat-figure text-primary">
                <BanknotesIcon className="h-8 w-8" />
              </div>
              <div className="stat-title">Current Balance</div>
              <div className="stat-value text-primary">{balance ? formatEther(balance) : "0"} ETH</div>
            </div>
            
            <div className="stat bg-base-200/80 backdrop-blur-md rounded-lg border border-base-300">
              <div className="stat-figure text-secondary">
                <HeartIcon className="h-8 w-8" />
              </div>
              <div className="stat-title">Total Donated</div>
              <div className="stat-value text-secondary">{totalDeposited ? formatEther(totalDeposited) : "0"} ETH</div>
            </div>
            
            <div className="stat bg-base-200/80 backdrop-blur-md rounded-lg border border-base-300">
              <div className="stat-figure">
                {isLocked ? <LockClosedIcon className="h-8 w-8 text-warning" /> : <LockOpenIcon className="h-8 w-8 text-success" />}
              </div>
              <div className="stat-title">Vault Status</div>
              <div className={`stat-value ${isLocked ? "text-warning" : "text-success"}`}>
                {isLocked ? "Locked" : "Unlocked"}
              </div>
            </div>
            
            <div className="stat bg-base-200/80 backdrop-blur-md rounded-lg border border-base-300">
              <div className="stat-figure text-info">
                <ClockIcon className="h-8 w-8" />
              </div>
              <div className="stat-title">Time Until Unlock</div>
              <div className="stat-value text-info text-2xl">{formatTimeRemaining(timeUntilVesting)}</div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-grow w-full mt-8 px-8 py-12">
          <div className="flex justify-center items-start gap-6 flex-col lg:flex-row max-w-7xl mx-auto">
            
            {/* Donate Card */}
            <div className="card bg-base-200/80 backdrop-blur-md shadow-xl w-full lg:w-1/2 border border-base-300">
              <div className="card-body">
                <h2 className="card-title text-2xl">
                  <HeartIcon className="h-6 w-6 text-error" />
                  Make a Donation
                </h2>
                <p className="text-sm text-base-content/70 mb-4">
                  Support disaster relief efforts with transparent, blockchain-verified donations
                </p>
                
                <div className="space-y-4">
                  <div className="form-control">
                    <label className="label">
                      <span className="label-text font-semibold">Amount (ETH)</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.1"
                      value={donationAmount}
                      onChange={(e) => setDonationAmount(e.target.value)}
                      className="input input-bordered w-full"
                    />
                  </div>
                  
                  <button
                    onClick={handleDonate}
                    disabled={isDepositing || !donationAmount || parseFloat(donationAmount) <= 0}
                    className="btn btn-error w-full"
                  >
                    {isDepositing ? (
                      <>
                        <span className="loading loading-spinner"></span>
                        Processing...
                      </>
                    ) : (
                      <>
                        <HeartIcon className="h-5 w-5" />
                        Donate {donationAmount || "0"} ETH
                      </>
                    )}
                  </button>
                  
                  <div className="alert alert-info mt-4">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <div className="text-sm">
                      <p><strong>100% Transparent:</strong> All donations are recorded on the blockchain. Funds can only be released to verified recipients after the time-lock period.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Panel */}
            <div className="card w-full xl:w-1/2 bg-base-100/80 backdrop-blur-md shadow-xl border border-base-300">
              <div className="card-body">
                <h2 className="card-title text-2xl">
                  <ShieldCheckIcon className="h-6 w-6 text-success" />
                  Admin Control Panel
                </h2>
                <p className="text-sm text-base-content/70 mb-4">
                  Manage whitelisted recipients and release funds to verified organizations
                </p>
                
                {!isAdmin ? (
                  <div className="alert alert-warning">
                    <XCircleIcon className="h-6 w-6" />
                    <span>Only the admin can manage recipients and release funds.</span>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Emergency Lock Control */}
                    <div className="border border-base-300 rounded-lg p-4 bg-base-300/30">
                      <h3 className="font-bold mb-3 flex items-center gap-2">
                        {emergencyLocked ? (
                          <LockClosedIcon className="h-5 w-5 text-error" />
                        ) : (
                          <LockOpenIcon className="h-5 w-5 text-success" />
                        )}
                        Emergency Lock Control
                      </h3>
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <p className="text-sm mb-2">
                            Current Status: 
                            <span className={`ml-2 font-bold ${emergencyLocked ? "text-error" : "text-success"}`}>
                              {emergencyLocked ? "🔒 LOCKED" : "🔓 UNLOCKED"}
                            </span>
                          </p>
                          <p className="text-xs text-base-content/70">
                            {emergencyLocked 
                              ? "Vault is emergency locked. No funds can be released even if time-lock expired."
                              : "Emergency lock is off. Normal time-lock rules apply."
                            }
                          </p>
                        </div>
                        <button
                          className={`btn ${emergencyLocked ? "btn-success" : "btn-error"} btn-sm`}
                          onClick={handleToggleLock}
                          disabled={isTogglingLock}
                        >
                          {isTogglingLock ? (
                            <span className="loading loading-spinner loading-sm"></span>
                          ) : emergencyLocked ? (
                            <>
                              <LockOpenIcon className="h-4 w-4" />
                              Unlock
                            </>
                          ) : (
                            <>
                              <LockClosedIcon className="h-4 w-4" />
                              Lock
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Manage Recipients */}
                    <div className="border border-base-300 rounded-lg p-4">
                      <h3 className="font-bold mb-3 flex items-center gap-2">
                        <UserGroupIcon className="h-5 w-5" />
                        Manage Recipients
                      </h3>
                      
                      <div className="form-control mb-3">
                        <label className="label">
                          <span className="label-text font-semibold">Recipient Address</span>
                        </label>
                        <input
                          type="text"
                          placeholder="0x..."
                          value={recipientAddress}
                          onChange={(e) => setRecipientAddress(e.target.value)}
                          className="input input-bordered w-full font-mono text-sm"
                        />
                      </div>
                      
                      {recipientAddress && recipientAddress.startsWith("0x") && (
                        <div className="mb-3">
                          <div className={`badge ${isWhitelisted ? "badge-success" : "badge-ghost"}`}>
                            {isWhitelisted ? "✓ Whitelisted" : "Not Whitelisted"}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        <button
                          onClick={handleAddRecipient}
                          disabled={isAddingRecipient || !recipientAddress || !recipientAddress.startsWith("0x") || isWhitelisted}
                          className="btn btn-success flex-1"
                        >
                          {isAddingRecipient ? <span className="loading loading-spinner"></span> : <CheckCircleIcon className="h-5 w-5" />}
                          Add
                        </button>
                        <button
                          onClick={handleRemoveRecipient}
                          disabled={isRemovingRecipient || !recipientAddress || !recipientAddress.startsWith("0x") || !isWhitelisted}
                          className="btn btn-error flex-1"
                        >
                          {isRemovingRecipient ? <span className="loading loading-spinner"></span> : <XCircleIcon className="h-5 w-5" />}
                          Remove
                        </button>
                      </div>
                    </div>
                    
                    {/* Release Funds */}
                    <div className="border border-base-300 rounded-lg p-4">
                      <h3 className="font-bold mb-3 flex items-center gap-2">
                        <BanknotesIcon className="h-5 w-5" />
                        Release Funds
                      </h3>
                      
                      {isLocked && (
                        <div className="alert alert-warning mb-3">
                          <LockClosedIcon className="h-5 w-5" />
                          <span>Time-lock active! Funds unlock in {formatTimeRemaining(timeUntilVesting)}</span>
                        </div>
                      )}
                      
                      <div className="form-control mb-3">
                        <label className="label">
                          <span className="label-text font-semibold">Recipient Address</span>
                        </label>
                        <input
                          type="text"
                          placeholder="0x..."
                          value={releaseRecipient}
                          onChange={(e) => setReleaseRecipient(e.target.value)}
                          className="input input-bordered w-full font-mono text-sm"
                        />
                      </div>
                      
                      {releaseRecipient && releaseRecipient.startsWith("0x") && withdrawnAmount !== undefined && (
                        <div className="text-sm mb-2">
                          <span className="font-semibold">Previously withdrawn:</span> {formatEther(withdrawnAmount)} ETH
                        </div>
                      )}
                      
                      <div className="form-control mb-3">
                        <label className="label">
                          <span className="label-text font-semibold">Amount (ETH)</span>
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0.5"
                          value={trancheAmount}
                          onChange={(e) => setTrancheAmount(e.target.value)}
                          className="input input-bordered w-full"
                        />
                      </div>
                      
                      <button
                        onClick={handleReleaseTranche}
                        disabled={isReleasingTranche || isLocked || !releaseRecipient || !trancheAmount || parseFloat(trancheAmount) <= 0}
                        className="btn btn-primary w-full"
                      >
                        {isReleasingTranche ? (
                          <>
                            <span className="loading loading-spinner"></span>
                            Releasing...
                          </>
                        ) : (
                          "Release Tranche"
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Transparency Dashboard */}
          <div className="max-w-7xl mx-auto mt-12">
            <div className="card bg-base-100/80 backdrop-blur-md shadow-xl border border-base-300">
              <div className="card-body">
                <h2 className="card-title text-2xl mb-4">
                  <ShieldCheckIcon className="h-6 w-6 text-primary" />
                  Transparency Dashboard
                </h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Donation History */}
                  <div>
                    <h3 className="font-bold mb-3 text-lg">Recent Donations</h3>
                    <div className="overflow-x-auto max-h-96 overflow-y-auto">
                      {depositEvents && depositEvents.length > 0 ? (
                        <table className="table table-zebra table-sm">
                          <thead>
                            <tr>
                              <th>Donor</th>
                              <th>Amount</th>
                              <th>Time</th>
                            </tr>
                          </thead>
                          <tbody>
                            {[...depositEvents].reverse().map((event, idx) => (
                              <tr key={idx}>
                                <td>
                                  <Address address={event.args.donor} />
                                </td>
                                <td className="font-mono">{formatEther(event.args.amount)} ETH</td>
                                <td className="text-xs">
                                  {new Date(Number(event.args.timestamp) * 1000).toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="text-center text-base-content/50 py-8">
                          No donations yet. Be the first to contribute!
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Fund Release History */}
                  <div>
                    <h3 className="font-bold mb-3 text-lg">Fund Releases</h3>
                    <div className="overflow-x-auto max-h-96 overflow-y-auto">
                      {trancheEvents && trancheEvents.length > 0 ? (
                        <table className="table table-zebra table-sm">
                          <thead>
                            <tr>
                              <th>Recipient</th>
                              <th>Amount</th>
                              <th>Time</th>
                            </tr>
                          </thead>
                          <tbody>
                            {[...trancheEvents].reverse().map((event, idx) => (
                              <tr key={idx}>
                                <td>
                                  <Address address={event.args.recipient} />
                                </td>
                                <td className="font-mono">{formatEther(event.args.amount)} ETH</td>
                                <td className="text-xs">
                                  {new Date(Number(event.args.timestamp) * 1000).toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="text-center text-base-content/50 py-8">
                          No funds released yet.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Info Section */}
          <div className="max-w-7xl mx-auto mt-8">
            <div className="alert alert-info">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                className="stroke-current shrink-0 w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
              <div className="text-sm">
                <p>
                  <strong>How Relief-Vault Prevents Fraud:</strong> Traditional disaster relief suffers from fund
                  diversion, phantom vendors, and fake beneficiaries. Relief-Vault uses blockchain technology with
                  time-locked releases and whitelisted recipients to ensure 100% transparency and prevent
                  misappropriation. Every transaction is permanently recorded on-chain and publicly verifiable.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;
