import { useState } from 'react';
import type { ReviewBoxProps } from '@/ui/tracking/ReviewBox';
import { MAX_COMMENT, STAR_LABELS, reviewProblem, type ReviewState } from './publicTracking';

export type ReviewSubmitResult = { ok: true } | { ok: false; kind: 'already' | 'not_delivered' | 'closed' | 'other'; text?: string };

type Options = {
  /** Used to make unique field ids when two boxes could exist. */
  idPrefix: string;
  /** What the server says about this order's review. undefined = not known yet: nothing is shown. */
  review: ReviewState | undefined;
  /** Sends the review. Returns what happened; never throws. */
  submit: (rating: number, comment: string) => Promise<ReviewSubmitResult>;
};

const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);

/**
 * The review box for one order: five stars, optional text, one submit, and the "already reviewed / thank you" states.
 * Shared by the anonymous tracking page (review token) and the signed-in order page (customer login).
 */
export function useReviewForm({ idPrefix, review, submit }: Options): ReviewBoxProps | undefined {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isBusy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  // The review as sent from this screen, shown at once without waiting for another fetch.
  const [sent, setSent] = useState<{ rating?: number; comment?: string } | undefined>();

  if (!review || review.state === 'unavailable') return undefined;
  const title = 'How was your delivery?';

  const doneBox = (r: { rating?: number; comment?: string }): ReviewBoxProps => ({
    title,
    done: {
      title: 'Thank you for your feedback!',
      text: r.rating ? 'Your review has been saved.' : 'This order has already been reviewed. Thank you!',
      starsText: r.rating ? stars(r.rating) : '',
      starsAria: r.rating ? `${r.rating} out of 5 stars` : '',
      comment: r.comment,
    },
  });

  if (sent) return doneBox(sent);
  if (review.state === 'submitted') return doneBox({ rating: review.rating, comment: review.comment });
  if (review.state === 'closed') return { title, closedText: 'The time to review this delivery has passed.' };

  const onSubmit = async () => {
    const problem = reviewProblem(rating);
    if (problem) return setError(problem);
    setBusy(true);
    setError(undefined);
    const r = await submit(rating, comment);
    setBusy(false);
    if (r.ok) return setSent({ rating, comment: comment.trim() || undefined });
    if (r.kind === 'already') return setSent({}); // someone (another tab / device) got there first
    setError(r.text ?? 'We could not save your review. Please try again.');
  };

  return {
    title,
    errorMessage: error,
    form: {
      hint: 'Rate your delivery from 1 to 5 stars. Written feedback is optional.',
      starsLabel: 'Your rating',
      stars: [1, 2, 3, 4, 5].map((v) => ({ value: v, ariaLabel: `${v} ${v === 1 ? 'star' : 'stars'}, ${STAR_LABELS[v - 1]}`, isOn: v <= rating })),
      onSelect: (v) => {
        setRating(v);
        setError(undefined);
      },
      selectedText: rating ? STAR_LABELS[rating - 1] : '',
      comment: { id: `${idPrefix}-review-comment`, label: 'Feedback (optional)', value: comment, onChange: setComment, isMultiline: true, maxLength: MAX_COMMENT, placeholder: 'Tell us about your delivery' },
      submit: { label: 'Submit review', onClick: () => void onSubmit(), isLoading: isBusy },
    },
  };
}
