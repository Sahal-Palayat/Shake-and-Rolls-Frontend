import { useCallback, useEffect, useRef, useState } from 'react';
import { api, errorText, unwrap } from '@/features/api/client';
import { formatDateTime } from '@/features/common/format';
import type { TrackingSharePanelProps } from '@/ui/tracking/TrackingSharePanel';
import { smsHref, whatsappHref } from './share';

type Options = {
  orderId: string;
  /** Only the people who may switch links off (kitchen / admin) get the revoke button. */
  canRevoke?: boolean;
};

/**
 * Share panel for staff / riders: make a link, then WhatsApp / SMS / copy.
 * The link is made on a button press (not on open), and kept in memory only: the server never stores the raw token,
 * so it cannot be shown again later. Pressing "new link" makes another one; earlier links keep working until they expire.
 */
export function useTrackingShare({ orderId, canRevoke }: Options): TrackingSharePanelProps {
  const [link, setLink] = useState<{ url: string; expiresAt: string } | undefined>();
  const [isCreating, setCreating] = useState(false);
  const [isRevoking, setRevoking] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // another order opened in the same panel: forget the old link
  useEffect(() => {
    setLink(undefined);
    setError(undefined);
    setCopied(false);
  }, [orderId]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const create = useCallback(async () => {
    setCreating(true);
    setError(undefined);
    try {
      setLink(await unwrap(api.POST('/api/orders/{id}/tracking-link', { params: { path: { id: orderId } } })));
      setCopied(false);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setCreating(false);
    }
  }, [orderId]);

  const revoke = useCallback(async () => {
    setRevoking(true);
    setError(undefined);
    try {
      await unwrap(api.POST('/api/orders/{id}/tracking-links/revoke', { params: { path: { id: orderId } } }));
      setLink(undefined);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setRevoking(false);
    }
  }, [orderId]);

  const copy = useCallback(async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link.url);
    } catch {
      // clipboard blocked (http, old browser): select-all box below is the fallback
      setError('Copy was blocked. Press and hold the link below to copy it.');
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2500);
  }, [link]);

  return {
    title: 'Customer tracking link',
    hint: 'Send the customer a link where they can follow this delivery live. It works for 24 hours.',
    errorMessage: error,
    create: link ? undefined : { label: 'Create tracking link', onClick: () => void create(), isLoading: isCreating },
    ready: link
      ? {
          urlText: link.url,
          whatsapp: { label: 'Share via WhatsApp', href: whatsappHref(link.url) },
          sms: { label: 'Share via SMS', href: smsHref(link.url) },
          copy: { label: 'Copy Tracking Link', onClick: () => void copy() },
          copiedText: copied ? 'Link copied' : undefined,
          expiresText: `Valid until ${formatDateTime(link.expiresAt)}. You still press Send yourself.`,
        }
      : undefined,
    revoke: canRevoke ? { label: 'Revoke all links', onClick: () => void revoke(), isBusy: isRevoking } : undefined,
  };
}
