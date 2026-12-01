import { useState } from 'react';
import { FEEDBACK_MAX_LENGTH } from '@bugshop/protocol';
import { ACCOUNT_ERROR_TEXT, api } from '../account/api';
import { useAccount } from '../account/store';
import { linkTo } from '../router';

/** Floating "Feedback" button (bottom right) that opens a small form. Feedback is read in the private admin dashboard. */
export function FeedbackButton() {
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);
  const signedIn = account.status === 'ready' || account.status === 'unnamed';

  const close = () => {
    setOpen(false);
    if (state === 'sent') {
      setState('idle');
      setMessage('');
    }
    setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    setError(null);
    const res = await api.sendFeedback(message.trim());
    if (res.ok) setState('sent');
    else {
      setState('idle');
      setError(
        res.error === 'slow-down'
          ? 'You have sent a lot of feedback recently. Try again in an hour.'
          : res.error === 'reauth-required'
            ? 'Sign in to send feedback.'
            : ACCOUNT_ERROR_TEXT[res.error],
      );
    }
  };

  return (
    <div className="feedback">
      {open && (
        <section className="feedback-panel" aria-label="Send feedback">
          <h3>Send feedback</h3>
          {!signedIn ? (
            <p>
              <a href="/" onClick={e => (close(), linkTo('/')(e))}>Sign in</a> to send feedback.
            </p>
          ) : state === 'sent' ? (
            <p role="status">Thanks! Your feedback reached the camp.</p>
          ) : (
            <form onSubmit={submit}>
              <label>
                Ideas, bugs, anything on your mind
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  maxLength={FEEDBACK_MAX_LENGTH}
                  rows={5}
                  required
                  autoFocus
                />
              </label>
              {error && <p className="error" role="alert">{error}</p>}
              <button type="submit" className="primary" disabled={state === 'sending' || !message.trim()}>
                {state === 'sending' ? 'Sending…' : 'Send'}
              </button>
            </form>
          )}
        </section>
      )}
      <button type="button" className="feedback-toggle" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}>
        {open ? 'Close' : 'Feedback'}
      </button>
    </div>
  );
}
