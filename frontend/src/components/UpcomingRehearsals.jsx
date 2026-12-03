
export default function UpcomingRehearsals(props) {
  const rehearsals = props.rehearsals;

  return (
    <section className="upcoming-rehearsals">

      <div className="rehearsals-header">
        <h2>Upcoming Rehearsals</h2>
        <p>View all</p>
      </div>

      <div className="rehearsals-list">
        {rehearsals.map((rehearsal) => (
          <article
            className="rehearsal-item"
            key={rehearsal.id}
          >
            <div className="rehearsal-date">
              <p>{rehearsal.date}</p>
            </div>

            <div className="rehearsal-details">
              <h3>{rehearsal.title}</h3>
              <p>{rehearsal.production}</p>

              <div className="rehearsal-meta">
                <span>{rehearsal.time}</span>
                <span>{rehearsal.venue}</span>
              </div>
            </div>

          </article>
        ))}
      </div>

    </section>
  );
}
