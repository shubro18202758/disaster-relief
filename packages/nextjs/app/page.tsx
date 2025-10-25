"use client";

import Link from "next/link";
import type { NextPage } from "next";
import { ArrowRightIcon, ShieldCheckIcon, LockClosedIcon, ClockIcon, GlobeAltIcon, CheckBadgeIcon } from "@heroicons/react/24/outline";

const Home: NextPage = () => {
  return (
    <>
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: "url(/landing-background.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }}
      >
        <div className="absolute inset-0 bg-black/75"></div>
      </div>

      <div className="relative z-10 min-h-screen">
        <section className="min-h-screen flex items-center justify-center px-4 py-20">
          <div className="max-w-6xl mx-auto text-center">
            <h1 className="text-6xl md:text-8xl font-bold text-white mb-6 drop-shadow-2xl">
              END THE AID BLACK HOLE
            </h1>
            <h2 className="text-3xl md:text-4xl font-semibold text-orange-400 mb-8 drop-shadow-lg">
              Verify Every Rupee, Trust Only Code.
            </h2>
            <p className="text-xl md:text-2xl text-gray-200 max-w-4xl mx-auto mb-12 leading-relaxed drop-shadow-md">
              Relief-Vault is a <span className="text-orange-400 font-semibold">decentralized, non-custodial smart contract</span> that replaces 
              centralized bureaucracy and ensures donated disaster relief funds reach the approved recipients—
              <span className="text-green-400 font-semibold"> always transparent, always on time</span>.
            </p>
            <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-16 drop-shadow-md">
              We are eliminating the single biggest challenge in humanitarian aid: 
              <span className="text-red-400 font-bold"> the crisis of trust</span> and the loss of funds to misappropriation.
            </p>
            <Link 
              href="/vault"
              className="inline-flex items-center gap-3 bg-orange-600 hover:bg-orange-700 text-white text-xl font-bold px-10 py-5 rounded-lg transition-all duration-300 shadow-2xl hover:shadow-orange-500/50 hover:scale-105"
            >
              Launch Relief-Vault
              <ArrowRightIcon className="h-6 w-6" />
            </Link>
          </div>
        </section>

        <section className="py-20 px-4 bg-gradient-to-b from-black/80 to-red-900/30">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-5xl font-bold text-red-400 mb-8 text-center drop-shadow-lg">
              The Problem: The Crisis of Trust
            </h2>
            <div className="bg-black/60 backdrop-blur-md rounded-2xl p-10 border border-red-500/30 shadow-2xl">
              <p className="text-xl text-gray-200 leading-relaxed mb-6">
                The traditional model of disaster relief is <span className="text-red-400 font-semibold">centralized, slow, and non-transparent</span>. 
                Intermediaries, banks, and lengthy administrative processes create vulnerabilities exploited by corrupt officials and fraudulent agents.
              </p>
              <p className="text-xl text-gray-200 leading-relaxed mb-6">
                Funds are often <span className="text-red-400 font-semibold">diverted for non-disaster purposes</span>, and payments are made to 
                <span className="text-red-400 font-semibold"> fake vendors or ineligible beneficiaries</span> using fabricated documents.
              </p>
              <p className="text-xl text-gray-200 leading-relaxed">
                The result is a <span className="text-red-400 font-bold text-2xl">total loss of confidence</span> from donors 
                and <span className="text-red-400 font-bold text-2xl">tragic delays</span> for those in need.
              </p>
            </div>
          </div>
        </section>

        <section className="py-20 px-4 bg-gradient-to-b from-red-900/30 to-blue-900/30">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-5xl font-bold text-blue-400 mb-8 text-center drop-shadow-lg">
              The Solution: Introducing Blockchain
            </h2>
            <div className="bg-black/60 backdrop-blur-md rounded-2xl p-10 border border-blue-500/30 shadow-2xl mb-12">
              <h3 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <GlobeAltIcon className="h-10 w-10 text-blue-400" />
                Code is Law: What a Blockchain Does
              </h3>
              <p className="text-xl text-gray-200 leading-relaxed mb-6">
                A blockchain is a <span className="text-blue-400 font-semibold">distributed, immutable ledger</span> where data 
                (like a transaction) is recorded across thousands of computers simultaneously. Once a record is finalized, 
                it <span className="text-green-400 font-semibold">can never be altered or deleted</span>.
              </p>
              <p className="text-xl text-gray-200 leading-relaxed">
                This technology eliminates the need for a central authority because every network participant verifies the transaction history. 
                By placing the donation fund on a blockchain via a <span className="text-blue-400 font-semibold">Solidity Smart Contract</span>, 
                we ensure that the disbursement rules are <span className="text-green-400 font-bold">enforced by self-executing code, not human discretion</span>.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 backdrop-blur-md rounded-2xl p-8 border border-blue-400/30 shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <ClockIcon className="h-12 w-12 text-blue-400" />
                  <h4 className="text-2xl font-bold text-white">Time-Lock Vesting</h4>
                </div>
                <p className="text-lg text-gray-200 leading-relaxed mb-4">
                  Donated funds are <span className="text-blue-400 font-semibold">locked by a vesting schedule</span>. 
                  The contract only allows withdrawal of small, predefined tranches over a set period.
                </p>
                <p className="text-lg text-green-400 font-semibold">
                  ✅ Makes it mathematically impossible to drain the fund instantly
                </p>
              </div>

              <div className="bg-gradient-to-br from-green-600/20 to-teal-600/20 backdrop-blur-md rounded-2xl p-8 border border-green-400/30 shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <CheckBadgeIcon className="h-12 w-12 text-green-400" />
                  <h4 className="text-2xl font-bold text-white">Vetted Whitelisting</h4>
                </div>
                <p className="text-lg text-gray-200 leading-relaxed mb-4">
                  Funds can only be sent to addresses that have been <span className="text-green-400 font-semibold">pre-vetted and publicly whitelisted</span> by 
                  an administrative authority.
                </p>
                <p className="text-lg text-green-400 font-semibold">
                  ✅ Prevents siphoning to unverified accounts or fraudulent claims
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 px-4 bg-gradient-to-b from-blue-900/30 to-green-900/30">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-5xl font-bold text-green-400 mb-8 text-center drop-shadow-lg">
              The Relief-Vault Guarantee
            </h2>
            <div className="bg-black/60 backdrop-blur-md rounded-2xl p-10 border border-green-500/30 shadow-2xl">
              <div className="flex items-start gap-4 mb-8">
                <ShieldCheckIcon className="h-16 w-16 text-green-400 flex-shrink-0" />
                <div>
                  <h3 className="text-3xl font-bold text-white mb-4">Security Through Code</h3>
                  <p className="text-xl text-gray-200 leading-relaxed">
                    Relief-Vault embeds trust directly into the protocol through <span className="text-green-400 font-semibold">two unique constraints</span> on the funds. 
                    These are not policies or promises—they are <span className="text-orange-400 font-bold">immutable rules enforced by mathematics</span>.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-green-900/20 rounded-lg p-6 border border-green-500/50">
                  <h4 className="text-xl font-bold text-green-400 mb-3">🔒 Time-Lock Security</h4>
                  <p className="text-gray-200">
                    Non-custodial funds locked by vesting schedule. Only small tranches can be released over time 
                    via <code className="text-orange-400 bg-black/50 px-2 py-1 rounded">releaseTranche()</code> function.
                  </p>
                </div>

                <div className="bg-green-900/20 rounded-lg p-6 border border-green-500/50">
                  <h4 className="text-xl font-bold text-green-400 mb-3">✅ Whitelist Integrity</h4>
                  <p className="text-gray-200">
                    Funds can only be sent to pre-vetted, publicly whitelisted addresses. 
                    Prevents unauthorized withdrawals to fake accounts or shell companies.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 px-4 bg-gradient-to-b from-green-900/30 to-purple-900/30">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-5xl font-bold text-purple-400 mb-8 text-center drop-shadow-lg">
              Real-Time Transparency & Future Impact
            </h2>
            <div className="bg-black/60 backdrop-blur-md rounded-2xl p-10 border border-purple-500/30 shadow-2xl mb-12">
              <p className="text-xl text-gray-200 leading-relaxed mb-6">
                Every deposit and release is an <span className="text-purple-400 font-semibold">immutable, public transaction event</span> that 
                can be tracked on a block explorer. Donors can check the contract at any moment to verify the exact amount remaining 
                and the exact recipient of the last disbursement—achieving <span className="text-green-400 font-bold">true real-time auditability</span>.
              </p>
              <p className="text-xl text-gray-200 leading-relaxed">
                Our future vision is to evolve Relief-Vault into a <span className="text-purple-400 font-semibold">Decentralized Autonomous Organization (DAO)</span>, 
                allowing the global donor community to vote collectively on whitelisting new aid recipients and deploying funds based on 
                validated external triggers (like an oracle confirming a disaster event).
              </p>
            </div>

            <div className="text-center">
              <h3 className="text-4xl font-bold text-white mb-6 drop-shadow-lg">
                Relief-Vault is Building the Future of Transparent, Accountable Aid
              </h3>
              <Link 
                href="/vault"
                className="inline-flex items-center gap-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white text-2xl font-bold px-12 py-6 rounded-lg transition-all duration-300 shadow-2xl hover:shadow-purple-500/50 hover:scale-105"
              >
                <LockClosedIcon className="h-8 w-8" />
                Experience the Vault
                <ArrowRightIcon className="h-8 w-8" />
              </Link>
            </div>
          </div>
        </section>

        <footer className="py-12 px-4 bg-black/80 backdrop-blur-md border-t border-gray-700">
          <div className="max-w-6xl mx-auto text-center">
            <p className="text-gray-400 text-lg">
              Built for WnCC IIT Bombay Web3 Hackathon 2025
            </p>
            <p className="text-gray-500 mt-2">
              Powered by Blockchain • Secured by Mathematics • Trusted by Code
            </p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default Home;
