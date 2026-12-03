export default function FeaturedProduction(props) {
  return (
    <article className="featured-production">

      <div className="production-header">
        <p>FEATURED PRODUCTION</p>
        <span>{props.status}</span>
      </div>

      <img
        src={props.productionImage}
        alt={props.playTitle}
        className="production-image"
      />

      <div className="production-details">
        <h2>{props.playTitle}</h2>
        <p>{props.playDescription}</p>
      </div>

      <div className="production-info">
        <div>
          <p>Status</p>
          <strong>{props.status}</strong>
        </div>

        <div>
          <p>Progress</p>
          <strong>{props.progress}%</strong>
        </div>
      </div>

      <div className="production-progress">
        <h3>Production Progress - {props.progress}%</h3>

        <div
          className="progress-track"
          role="progressbar"
          aria-label="Production progress"
          aria-valuenow={props.progress}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            className="progress-fill"
            style={{ width: `${props.progress}%` }}
          ></div>
        </div>
      </div>

      <p className="production-note">
        Rehearsals and production preparations are ongoing.
      </p>

    </article>
  );
}
