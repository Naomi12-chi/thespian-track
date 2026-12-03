
export default function StatCard(props) {
  return (
    <article className="stat-card">

      <div className="stat-card-header">
        <p>{props.title}</p>
        <span>{props.status}</span>
      </div>

      <h2>{props.number}</h2>

      <p className="stat-card-description">
        {props.description}
      </p>

    </article>
  );
}
