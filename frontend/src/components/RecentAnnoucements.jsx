
export default function RecentAnnouncements(props) {
  const announcements = props.announcements;

  return (
    <section className="recent-announcements">

      <div className="announcements-header">
        <h2>Recent Announcements</h2>
        <p>View all</p>
      </div>

      <div className="announcements-list">
        {announcements.map((announcement) => (
          <article
            className="announcement-item"
            key={announcement.id}
          >
            <div className="announcement-heading">
              <h3>{announcement.title}</h3>
              <span>{announcement.priority}</span>
            </div>

            <p>{announcement.message}</p>

            <div className="announcement-meta">
              <span>{announcement.author}</span>
              <span>{announcement.date}</span>
            </div>
          </article>
        ))}
      </div>

    </section>
  );
}
