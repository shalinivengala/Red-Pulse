import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Copy, ExternalLink, Shield, Clock, Hash } from 'lucide-react';

/**
 * BlockchainCertificateBadge
 * 
 * A reusable badge/panel displaying blockchain anchoring proof for a donation.
 * 
 * Props:
 *   blockchainData   — { txId, hash, anchoredAt, certificateId, eventType }
 *   ledgerTxId       — fallback tx id from donation.ledgerTxId
 *   ledgerHash       — fallback hash from donation.ledgerHash
 *   ledgerAnchoredAt — fallback timestamp
 *   certificateId    — the donation certificate ID
 *   donationId       — used to build the admin verify link
 *   compact          — if true, renders a compact inline badge
 */
const BlockchainCertificateBadge = ({
  blockchainData,
  ledgerTxId,
  ledgerHash,
  ledgerAnchoredAt,
  certificateId,
  donationId,
  compact = false,
}) => {
  const [copied, setCopied] = useState(null);

  const txId = blockchainData?.txId || ledgerTxId || '';
  const hash = blockchainData?.hash || ledgerHash || '';
  const anchoredAt = blockchainData?.anchoredAt || ledgerAnchoredAt || null;
  const certId = blockchainData?.certificateId || certificateId || '';

  const isLocal = txId.startsWith('LOCAL-') || txId.startsWith('MOCK-');
  const isAnchored = !!txId;

  const copyToClipboard = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // ignore
    }
  };

  const truncate = (str, len = 24) =>
    str && str.length > len ? `${str.slice(0, len)}…` : str;

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${
          isAnchored
            ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-300'
            : 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500'
        }`}
      >
        <Shield className="w-3.5 h-3.5" />
        {isAnchored ? (isLocal ? '⛓ Blockchain (Local)' : '⛓ On-Chain Verified') : 'Not Anchored'}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-blue-600/10 dark:bg-blue-600/20 border-b border-blue-200 dark:border-blue-800">
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-blue-800 dark:text-blue-200">
            Blockchain Certificate
          </p>
          <p className="text-xs text-blue-600 dark:text-blue-400">
            {isAnchored
              ? isLocal
                ? 'Anchored in local ledger simulation'
                : 'Anchored on Polygon blockchain'
              : 'Awaiting blockchain anchoring'}
          </p>
        </div>
        {isAnchored && (
          <div className="ml-auto">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="px-4 py-3 space-y-2.5">
        {/* Certificate ID */}
        {certId && (
          <div className="flex items-start gap-2">
            <Award className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 dark:text-gray-400">Certificate ID</p>
              <div className="flex items-center gap-2 mt-0.5">
                <code className="text-xs font-mono font-semibold text-gray-800 dark:text-gray-100 break-all">
                  {certId}
                </code>
                <button
                  onClick={() => copyToClipboard(certId, 'certId')}
                  className="flex-shrink-0 text-gray-400 hover:text-blue-500 transition-colors"
                  title="Copy"
                >
                  {copied === 'certId' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TX Hash */}
        {txId && (
          <div className="flex items-start gap-2">
            <Hash className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 dark:text-gray-400">Transaction Hash</p>
              <div className="flex items-center gap-2 mt-0.5">
                <code className="text-xs font-mono text-blue-700 dark:text-blue-300 break-all">
                  {truncate(txId, 32)}
                </code>
                <button
                  onClick={() => copyToClipboard(txId, 'txId')}
                  className="flex-shrink-0 text-gray-400 hover:text-blue-500 transition-colors"
                  title="Copy"
                >
                  {copied === 'txId' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SHA-256 Hash */}
        {hash && (
          <div className="flex items-start gap-2">
            <Shield className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 dark:text-gray-400">SHA-256 Event Hash</p>
              <div className="flex items-center gap-2 mt-0.5">
                <code className="text-xs font-mono text-indigo-600 dark:text-indigo-300 break-all">
                  {truncate(hash, 32)}
                </code>
                <button
                  onClick={() => copyToClipboard(hash, 'hash')}
                  className="flex-shrink-0 text-gray-400 hover:text-indigo-500 transition-colors"
                  title="Copy"
                >
                  {copied === 'hash' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Anchored At */}
        {anchoredAt && (
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Anchored At</p>
              <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                {new Date(anchoredAt).toLocaleString()}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer link */}
      {donationId && (
        <div className="px-4 py-2.5 border-t border-blue-200 dark:border-blue-800">
          <Link
            to={`/admin/blockchain?verifyType=donation&verifyId=${donationId}`}
            className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Verify on Blockchain Explorer
          </Link>
        </div>
      )}
    </div>
  );
};

export default BlockchainCertificateBadge;
