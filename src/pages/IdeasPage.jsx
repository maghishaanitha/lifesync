import { useMemo, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { useToast } from '../context/ToastContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { sortIdeasNewestFirst } from '../lib/planner';
import { PageHeading } from '../components/ui/PageHeading';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { IdeaComposer } from '../components/ideas/IdeaComposer';
import { IdeaCard } from '../components/ideas/IdeaCard';

function focusIdeasHeading() {
  const heading = document.getElementById('saved-ideas-heading');
  if (heading instanceof HTMLElement) heading.focus({ preventScroll: true });
}

export function IdeasPage() {
  usePageTitle('Ideas');
  const { state, deleteIdea } = usePlanner();
  const { notify } = useToast();
  const [pendingDelete, setPendingDelete] = useState(null);

  const ideas = useMemo(() => sortIdeasNewestFirst(state.ideas), [state.ideas]);

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    deleteIdea(pendingDelete.id);
    setPendingDelete(null);
    notify('Idea deleted.');
    requestAnimationFrame(focusIdeasHeading);
  };

  const focusComposer = () => {
    const title = document.getElementById('idea-title');
    if (title instanceof HTMLElement) title.focus();
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <PageHeading
        title="Ideas"
        description="A quiet place for thoughts worth keeping. Write them down now, come back to them whenever you like."
      >
        <span className="tag tag--outline">
          {ideas.length} saved {ideas.length === 1 ? 'idea' : 'ideas'}
        </span>
      </PageHeading>

      <IdeaComposer />

      <section aria-labelledby="saved-ideas-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <h2 id="saved-ideas-heading" tabIndex={-1} className="text-xl outline-none md:text-2xl">
            Saved ideas
          </h2>
          <p className="text-xs text-ink-muted">Newest first</p>
        </div>

        {ideas.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={Lightbulb}
              title="No ideas saved yet"
              text="Start with the first thing that comes to mind. It can be a title, a plan, or a single line you don’t want to lose."
              action={
                <button type="button" className="btn btn--secondary" onClick={focusComposer}>
                  Write your first idea
                </button>
              }
            />
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ideas.map((idea) => (
              <li key={idea.id} className="min-w-0">
                <IdeaCard idea={idea} onRequestDelete={setPendingDelete} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {pendingDelete ? (
        <ConfirmDialog
          title="Delete this idea?"
          description="It will be removed from your saved ideas for good. This can't be undone."
          confirmLabel="Delete idea"
          onConfirm={handleConfirmDelete}
          onClose={() => setPendingDelete(null)}
        >
          <p className="idea-card__body rounded-tile border border-line bg-surface-soft px-3 py-3">
            {pendingDelete.title ? (
              <span className="block font-display text-base font-bold text-ink">
                {pendingDelete.title}
              </span>
            ) : null}
            <span className="mt-1 block">{pendingDelete.body}</span>
          </p>
        </ConfirmDialog>
      ) : null}
    </div>
  );
}
