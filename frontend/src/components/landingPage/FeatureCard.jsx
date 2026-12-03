
import productionManagement from "../../assets/productionManagement.jpeg";
import rehearsalScheduling from "../../assets/rehearsalScheduling.jpeg";
import attendanceTracking from "../../assets/attendanceTracking.jpeg";
import productionAnnouncements from "../../assets/annoucements.jpeg";

export default function FeaturesSection() {
    return (
        <section className="features-section" id="features">

            <div className="features-header">
                <h3 className="features-eyebrow">
                    THE TOOLS BEHIND EVERY GREAT PRODUCTION
                </h3>

                <h1 className="features-title">
                    Everything Your Production Needs, In One Place.
                </h1>

                <p className="features-description">
                    From organising your cast to managing rehearsals and
                    tracking attendance, Thespian Track simplifies the
                    work behind every production, keeping everyone
                    informed, organised, and working together.
                </p>
            </div>

            <div className="features-grid">

                <FeatureCard
                    featureImage={productionManagement}
                    featureTitle="Production Management"
                    featureDescription="Keep your production organised from the very beginning. Manage cast members, assign production roles, and keep your entire team connected."
                />

                <FeatureCard
                    featureImage={rehearsalScheduling}
                    featureTitle="Rehearsal Scheduling"
                    featureDescription="Plan rehearsals with ease. Set dates, times, and venues so every cast member knows where they need to be and when."
                />

                <FeatureCard
                    featureImage={attendanceTracking}
                    featureTitle="Attendance Tracking"
                    featureDescription="Keep track of rehearsal participation. Record attendance and monitor who shows up throughout the production process."
                />

                <FeatureCard
                    featureImage={productionAnnouncements}
                    featureTitle="Production Announcements"
                    featureDescription="Keep everyone in the loop. Share important updates, rehearsal changes, and production information with your team."
                />

            </div>
        </section>
    );
}

function FeatureCard({ featureImage, featureTitle, featureDescription }) {
    return (
        <article className="feature-card">
            <div className="feature-image-container">
                <img
                    src={featureImage}
                    alt={featureTitle}
                    className="feature-image"
                />
            </div>

            <div className="feature-card-content">
                <h2 className="feature-card-title">
                    {featureTitle}
                </h2>

                <p className="feature-card-description">
                    {featureDescription}
                </p>
            </div>
        </article>
    );
}
