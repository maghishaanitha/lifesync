import { Clock, Trash2 } from 'lucide-react';
import { formatTimestamp } from '../../lib/dates';

function describeIdea(idea, limit = 96) {
  const title = idea.title?.trim();
  if (title) return title;
  const body = idea.body.trim().replace(/\s+/g, ' ');
  return body.length > limit ? `${body.slice(0, limit - 1)}…` : body;
}

export function IdeaCard({ idea, onRequestDelete }) {
  const label = describeIdea(idea, 60);
  const timestamp = formatTimestamp(idea.createdAt);

  return (
    <article className="idea-card">
      {idea.title ? <h3 className="idea-card__title">{idea.title}</h3> : null}
      <p className="idea-card__body">{idea.body}</p>

      <footer className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
        <p className="flex min-w-0 items-center gap-1.5 text-2xs font-medium text-ink-muted">
          <Clock className="icon icon--sm" aria-hidden="true" />
          {timestamp ? <time dateTime={idea.createdAt}>{timestamp}</time> : <span>Saved</span>}
        </p>
        <button
          type="button"
          className="btn btn--quiet btn--sm btn--danger-quiet"
          aria-label={`Delete idea: ${label}`}
          title="Delete idea"
          onClick={() => onRequestDelete(idea)}
        >
          <Trash2 className="icon icon--sm" aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
}
