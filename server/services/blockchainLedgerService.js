import crypto from 'crypto';
import { ethers } from 'ethers';
import dotenv from 'dotenv';

dotenv.config();

const LEDGER_MODE = process.env.LEDGER_MODE || 'local';
const API_URL = process.env.BLOCKCHAIN_API_URL;
const PRIVATE_KEY = process.env.BLOCKCHAIN_PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.BLOCKCHAIN_CONTRACT_ADDRESS;

let provider;
let wallet;
let contract;

const abi = [
  "function anchorHash(string memory storedHash) public",
  "event HashAnchored(string storedHash, uint256 timestamp)"
];

// Initialize blockchain connection if set to polygon mode
if (LEDGER_MODE === 'polygon') {
  if (API_URL && PRIVATE_KEY && CONTRACT_ADDRESS) {
    try {
      provider = new ethers.JsonRpcProvider(API_URL);
      wallet = new ethers.Wallet(PRIVATE_KEY, provider);
      contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);
      console.log('✅ Blockchain Ledger Service initialized on Polygon.');
    } catch (err) {
      console.error('❌ Failed to initialize blockchain ledger service:', err.message);
    }
  } else {
    console.warn('⚠️ LEDGER_MODE is set to polygon, but BLOCKCHAIN_API_URL, BLOCKCHAIN_PRIVATE_KEY, or BLOCKCHAIN_CONTRACT_ADDRESS is missing in .env.');
  }
}

/**
 * Computes the canonical SHA-256 hash of an event object.
 */
export const computeCanonicalEventHash = (event) => {
  const stableStringify = (value) => {
    if (value === null || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;

    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
  };

  const canonical = stableStringify(event);
  return crypto.createHash('sha256').update(canonical).digest('hex');
};

/**
 * Anchors a hash to the ledger (local simulation or actual Polygon blockchain).
 */
export const anchorHash = async ({ ledgerHash, ledgerMode = LEDGER_MODE }) => {
  // 1. Local Simulation Mode
  if (ledgerMode === 'local') {
    const txId = crypto
      .createHash('sha256')
      .update(`LOCAL_TX|${ledgerHash}`)
      .digest('hex')
      .slice(0, 32);

    return {
      ledgerMode,
      chainTxId: `LOCAL-${txId}`,
      anchoredHash: ledgerHash,
      anchoredAt: new Date().toISOString(),
    };
  }

  // 2. Real Polygon Blockchain Mode
  if (ledgerMode === 'polygon') {
    if (!contract || !provider) {
      throw new Error('Ethers contract/provider not initialized. Verify your .env variables.');
    }

    try {
      // Send transaction to the anchorHash smart contract method
      const tx = await contract.anchorHash(ledgerHash);
      
      // Wait for 1 confirmation block
      const receipt = await tx.wait();

      return {
        ledgerMode,
        chainTxId: receipt.hash,
        anchoredHash: ledgerHash,
        anchoredAt: new Date().toISOString(),
      };
    } catch (err) {
      console.error('❌ Polygon transaction failed:', err);
      throw new Error(`Polygon anchoring failed: ${err.message}`);
    }
  }

  // Default mock fallback
  const txId = crypto
    .createHash('sha256')
    .update(`TX|${ledgerHash}|${Date.now()}`)
    .digest('hex')
    .slice(0, 32);

  return {
    ledgerMode,
    chainTxId: `MOCK-${txId}`,
    anchoredHash: ledgerHash,
    anchoredAt: new Date().toISOString(),
  };
};

/**
 * Verifies a stored hash against the real on-chain transaction logs/inputs.
 */
export const verifyAnchoredHash = async ({ expectedLedgerHash, storedLedgerHash, chainTxId, ledgerMode = LEDGER_MODE }) => {
  // 1. Local Simulation Verification
  if (ledgerMode === 'local') {
    const match = expectedLedgerHash === storedLedgerHash;
    return { match, chainTxId, storedLedgerHash, expectedLedgerHash };
  }

  // 2. Real Polygon Blockchain Verification
  if (ledgerMode === 'polygon') {
    if (!provider) {
      throw new Error('Ethers provider not initialized.');
    }

    if (!chainTxId || chainTxId.startsWith('LOCAL-') || chainTxId.startsWith('MOCK-')) {
      return { match: false, chainTxId, storedLedgerHash, expectedLedgerHash, error: 'Record was anchored in local/mock mode.' };
    }

    try {
      // Fetch transaction by its hash
      const tx = await provider.getTransaction(chainTxId);
      if (!tx) {
        return { match: false, chainTxId, storedLedgerHash, expectedLedgerHash, error: 'Transaction not found on-chain.' };
      }

      // Decode input payload from transaction call
      const iface = new ethers.Interface(abi);
      const decoded = iface.parseTransaction({ data: tx.data });
      const onChainHash = decoded.args[0];

      const match = onChainHash === expectedLedgerHash;
      return { match, chainTxId, storedLedgerHash: onChainHash, expectedLedgerHash };
    } catch (err) {
      console.error('❌ Polygon verification error:', err);
      return { match: false, chainTxId, storedLedgerHash, expectedLedgerHash, error: err.message };
    }
  }

  // Fallback direct check
  const match = expectedLedgerHash === storedLedgerHash;
  return { match, chainTxId, storedLedgerHash, expectedLedgerHash };
};
