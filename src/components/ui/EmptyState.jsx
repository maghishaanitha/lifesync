export function EmptyState({ icon: Icon, title, text, action, as: Heading = 'h3' }) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon" aria-hidden="true">
        <Icon className="icon icon--lg" />
      </span>
      <Heading className="empty-state__title">{title}</Heading>
      {text ? <p className="empty-state__text">{text}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
