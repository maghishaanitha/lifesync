import { useRef, useState } from 'react';
import { Lightbulb, Plus } from 'lucide-react';
import { usePlanner } from '../../context/PlannerContext';
import { useToast } from '../../context/ToastContext';
import { LIMITS } from '../../lib/constants';

const TITLE_MAX = LIMITS.ideaTitle.max;
const BODY_MAX = LIMITS.ideaBody.max;

/**
 * Inline capture form. Title is optional, the idea itself is required, and
 * an empty save shows an inline error instead of doing nothing.
 */
export function IdeaComposer() {
  const { addIdea } = usePlanner();
  const { notify } = useToast();
  const titleRef = useRef(null);
  const bodyRef = useRef(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [bodyError, setBodyError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedBody = body.trim();
    if (!trimmedBody) {
      setBodyError('Write down the idea before saving it.');
      bodyRef.current?.focus();
      return;
    }

    addIdea({ title: title.trim(), body: trimmedBody });
    setTitle('');
    setBody('');
    setBodyError('');
    notify('Idea saved.');
    titleRef.current?.focus({ preventScroll: true });
  };

  const handleKeyDown = (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.requestSubmit();
    }
  };

  return (
    <section id="idea-composer" className="card p-5 md:p-6" aria-labelledby="idea-composer-heading">
      <div className="flex items-start gap-3">
        <span
          className="icon-tile"
          style={{
            '--nv-tile-bg': 'var(--nv-color-energy-tint)',
            '--nv-tile-fg': 'var(--nv-color-energy-deep)',
          }}
          aria-hidden="true"
        >
          <Lightbulb className="icon" />
        </span>
        <div className="min-w-0">
          <h2 id="idea-composer-heading" className="panel-title">
            Capture an idea
          </h2>
          <p className="panel-kicker mt-0.5">
            A spark, a name, a small plan. Save it now, shape it later.
          </p>
        </div>
      </div>

      <form
        className="form-stack mt-5"
        onSubmit={handleSubmit}
        onKeyDown={handleKeyDown}
        noValidate
      >
        <div className="field">
          <label htmlFor="idea-title" className="field__label">
            <span>Title</span>
            <span className="field__optional">
              Optional · {title.length}/{TITLE_MAX}
            </span>
          </label>
          <input
            ref={titleRef}
            id="idea-title"
            className="field__control"
            type="text"
            autoComplete="off"
            maxLength={TITLE_MAX}
            placeholder="e.g. A slow Sunday morning routine"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="idea-body" className="field__label">
            <span>The idea</span>
            <span className="field__optional">
              {body.length}/{BODY_MAX}
            </span>
          </label>
          <textarea
            ref={bodyRef}
            id="idea-body"
            className="field__control"
            rows={4}
            maxLength={BODY_MAX}
            placeholder="What’s the idea? Why does it matter? What’s the first step?"
            value={body}
            onChange={(event) => {
              setBody(event.target.value);
              if (bodyError) setBodyError('');
            }}
            aria-invalid={bodyError ? 'true' : undefined}
            aria-describedby={bodyError ? 'idea-body-error' : 'idea-body-hint'}
          />
          {bodyError ? (
            <p id="idea-body-error" className="field__error" role="alert">
              {bodyError}
            </p>
          ) : (
            <p id="idea-body-hint" className="field__hint">
              Required. A sentence is enough to remember it later.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-ink-muted">
            Press <kbd className="font-body font-semibold text-ink-soft">Ctrl/⌘ + Enter</kbd> to
            save quickly.
          </p>
          <button type="submit" className="btn btn--primary">
            <Plus className="icon" aria-hidden="true" />
            Save idea
          </button>
        </div>
      </form>
    </section>
  );
}
