
export default function RecentActivities(props) {
  const activities = props.activities;

  return (
    <section className="recent-activities">
      <h2>Recent Activity</h2>

      <div className="activities-list">
        {activities.map((activity) => (
          <article className="activity-item" key={activity.id}>
            <div className="activity-details">
              <h3>{activity.title}</h3>
              <p>{activity.description}</p>
              <span>
                {activity.time} · {activity.user}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
