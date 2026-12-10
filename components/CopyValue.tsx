'use client';

import { useState } from 'react';

// Click to copy. Three looks: a labelled row (default), a small inline chip, or a full block of text.
interface CopyValueProps {
  value: string;
  label?: string;
  display?: string;
  variant?: 'row' | 'inline' | 'block';
  children?: React.ReactNode;
}

const writeClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers that block the async clipboard (older Safari, some iframes).
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
};

const CopyValue = ({ value, label, display, variant = 'row', children }: CopyValueProps) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (await writeClipboard(value)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    }
  };
  const aria = `Copy ${label ? `${label} ` : ''}${value.length > 60 ? 'text' : value}`;

  if (variant === 'inline') {
    return (
      <button type="button" className="copy-inline" onClick={copy} aria-label={aria} data-copy={value} data-copied={copied}>
        {copied ? 'Copied' : display ?? value}
      </button>
    );
  }
  if (variant === 'block') {
    return (
      <button type="button" className="copy-block" onClick={copy} aria-label={aria} data-copy={value} data-copied={copied}>
        <span className="hint">{copied ? 'Copied' : 'Copy'}</span>
        {children ?? value}
      </button>
    );
  }
  return (
    <button type="button" className="copy" onClick={copy} aria-label={aria} data-copy={value} data-copied={copied}>
      {label ? <span className="k">{label}</span> : null}
      <span className="v">{copied ? 'Copied' : display ?? value}</span>
    </button>
  );
};

export default CopyValue;
