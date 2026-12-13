
import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import {
    UsersRound,
    CalendarDays,
    ClipboardCheck,
    Megaphone,
    ArrowRight,
} from "lucide-react";

import { getProductionById } from "../services/productionService";
import "../productionDetails.css";

function ProductionDetails() {
    const { productionId } = useParams();

    const [production, setProduction] = useState(null);
    const [myRole, setMyRole] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProduction = async () => {
            try {
                const data = await getProductionById(productionId);

                setProduction(data.production);
                setMyRole(data.myRole || "");
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProduction();
    }, [productionId]);

    if (loading) {
        return <p className="pd-message">Loading production...</p>;
    }

    if (error) {
        return <p className="pd-message pd-error">{error}</p>;
    }

    if (!production) {
        return <p className="pd-message">Production not found.</p>;
    }

    const navigationCards = [
        {
            title: "Cast & Crew",
            description: "View production members and their assigned roles.",
            icon: UsersRound,
            path: `/productions/${productionId}/members`,
        },
        {
            title: "Rehearsals",
            description: "View rehearsal schedules and manage sessions.",
            icon: CalendarDays,
            path: `/productions/${productionId}/rehearsals`,
        },
        {
            title: "Attendance",
            description: "View attendance records and participation history.",
            icon: ClipboardCheck,
            path: `/productions/${productionId}/attendance`,
        },
        {
            title: "Announcements",
            description: "Stay updated with important production information.",
            icon: Megaphone,
            path: `/productions/${productionId}/announcements`,
        },
    ];

    const status = (production.status || "upcoming").toLowerCase();

    return (
        <main className="pd-page">

            {/* BREADCRUMB */}
            <nav className="pd-breadcrumb" aria-label="Breadcrumb">
                <Link to="/productions">Productions</Link>
                <span className="pd-breadcrumb-divider">/</span>
                <span className="pd-breadcrumb-current">
                    {production.title}
                </span>
            </nav>

            {/* PRODUCTION HERO */}
            <section className="pd-hero">

                {/* IMAGE */}
                <ProductionCover
                    image={production.coverImage}
                    title={production.title}
                />

                {/* PRODUCTION INFORMATION */}
                <div className="pd-hero-content">

                    <span className="pd-eyebrow">
                        THEATRE PRODUCTION
                    </span>

                    <h1>{production.title}</h1>

                    <p className="pd-author">
                        {production.author ||
                            production.playwright ||
                            "Author not specified"}
                    </p>

                    <p className="pd-description">
                        {production.description ||
                            "No production description available."}
                    </p>

                    <div className="pd-status-row">
                        <span className={`pd-status ${status}`}>
                            {production.status || "Upcoming"}
                        </span>
                    </div>

                    {/* METADATA */}
                    <div className="pd-meta">

                        <div className="pd-meta-item">
                            <span className="pd-meta-label">Level</span>
                            <strong className="pd-meta-value">
                                {production.level || "Not specified"}
                            </strong>
                        </div>

                        <div className="pd-meta-item">
                            <span className="pd-meta-label">
                                Academic Session
                            </span>
                            <strong className="pd-meta-value">
                                {production.academicSession || "Not specified"}
                            </strong>
                        </div>

                        <div className="pd-meta-item">
                            <span className="pd-meta-label">Start Date</span>
                            <strong className="pd-meta-value">
                                {production.startDate
                                    ? new Date(
                                          production.startDate
                                      ).toLocaleDateString()
                                    : "Not set"}
                            </strong>
                        </div>

                        <div className="pd-meta-item">
                            <span className="pd-meta-label">End Date</span>
                            <strong className="pd-meta-value">
                                {production.endDate
                                    ? new Date(
                                          production.endDate
                                      ).toLocaleDateString()
                                    : "Not set"}
                            </strong>
                        </div>

                        <div className="pd-meta-item pd-role-item">
                            <span className="pd-meta-label">My Role</span>
                            <span className="pd-role-badge">
                                {myRole || "Lecturer / Administrator"}
                            </span>
                        </div>

                    </div>
                </div>
            </section>

            {/* PRODUCTION WORKSPACE */}
            <section className="pd-workspace">

                <div className="pd-section-heading">
                    <div>
                        <span className="pd-eyebrow">
                            YOUR PRODUCTION
                        </span>

                        <h2>Production Workspace</h2>

                        <p>
                            Manage and explore the different areas of this
                            production.
                        </p>
                    </div>
                </div>

                <div className="pd-navigation">

                    {navigationCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <Link
                                to={card.path}
                                className="pd-nav-card"
                                key={card.title}
                            >
                                <div className="pd-nav-icon">
                                    <Icon size={21} strokeWidth={1.8} />
                                </div>

                                <div className="pd-nav-content">
                                    <h3>{card.title}</h3>
                                    <p>{card.description}</p>
                                </div>

                                <ArrowRight
                                    className="pd-nav-arrow"
                                    size={19}
                                    strokeWidth={1.8}
                                />
                            </Link>
                        );
                    })}

                </div>
            </section>

        </main>
    );
}

/* Separate component so a failed image can show a fallback */
function ProductionCover({ image, title }) {
    const [imageFailed, setImageFailed] = useState(false);

    return (
        <div className="pd-cover">
            {image && !imageFailed ? (
                <img
                    src={image}
                    alt={title || "Theatre production"}
                    onError={() => setImageFailed(true)}
                />
            ) : (
                <div className="pd-cover-placeholder">
                    <span className="pd-mask-icon" aria-hidden="true">
                        🎭
                    </span>
                    <span>THESPIAN TRACK</span>
                </div>
            )}
        </div>
    );
}

export default ProductionDetails;
