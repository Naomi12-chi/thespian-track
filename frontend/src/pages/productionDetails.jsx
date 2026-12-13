
import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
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
        return <p className="production-loading">Loading production...</p>;
    }

    if (error) {
        return <p className="production-error">{error}</p>;
    }

    if (!production) {
        return <p className="production-empty">Production not found.</p>;
    }

    const navigationCards = [
        {
            title: "Cast & Crew",
            description: "View production members and their assigned roles.",
            icon: "♟",
            path: `/productions/${productionId}/members`,
        },
        {
            title: "Rehearsals",
            description: "View rehearsal schedules and manage sessions.",
            icon: "◷",
            path: `/productions/${productionId}/rehearsals`,
        },
        {
            title: "Attendance",
            description: "View attendance records and participation history.",
            icon: "✓",
            path: `/productions/${productionId}/attendance`,
        },
        {
            title: "Announcements",
            description: "Stay updated with important production information.",
            icon: "📢",
            path: `/productions/${productionId}/announcements`,
        },
    ];

    return (
        <main className="production-details">

            {/* Breadcrumb */}
            <div className="production-breadcrumb">
                <Link to="/productions">Productions</Link>
                <span>/</span>
                <span>{production.title}</span>
            </div>

            {/* Production Header */}
            <section className="production-header">

                <div className="production-header-top">
                    {production.coverImage && (
                        <img
                            src={production.coverImage}
                            alt={production.title}
                            className="production-cover"
                        />
                    )}
                    <div className="production-header-info">
                        <h1>{production.title}</h1>

                        <p className="production-description">
                            {production.description || "No production description available."}
                        </p>

                        <span className={`production-status ${(production.status || "upcoming").toLowerCase()}`}>
                            {production.status || "Upcoming"}
                        </span>
                    </div>
                </div>

                {/* Production Information */}
                <div className="production-meta">

                    <div className="production-meta-item">
                        <span className="production-meta-label">Level</span>
                        <span className="production-meta-value">
                            {production.level || "Not specified"}
                        </span>
                    </div>

                    <div className="production-meta-item">
                        <span className="production-meta-label">Academic Session</span>
                        <span className="production-meta-value">
                            {production.academicSession || "Not specified"}
                        </span>
                    </div>

                    <div className="production-meta-item">
                        <span className="production-meta-label">Start Date</span>
                        <span className="production-meta-value">
                            {production.startDate
                                ? new Date(production.startDate).toLocaleDateString()
                                : "Not set"}
                        </span>
                    </div>

                    <div className="production-meta-item">
                        <span className="production-meta-label">End Date</span>
                        <span className="production-meta-value">
                            {production.endDate
                                ? new Date(production.endDate).toLocaleDateString()
                                : "Not set"}
                        </span>
                    </div>

                    <div className="production-meta-item">
                        <span className="production-meta-label">My Role</span>
                        <span className="production-meta-value">
                            {myRole || "Lecturer / Administrator"}
                        </span>
                    </div>

                </div>
            </section>

            {/* Production Navigation */}
            <section className="production-section">

                <div className="production-section-heading">
                    <h2>Production Workspace</h2>
                    <p>Manage and explore the different areas of this production.</p>
                </div>

                <div className="production-navigation">

                    {navigationCards.map((card) => (
                        <Link
                            to={card.path}
                            className="production-nav-card"
                            key={card.title}
                        >
                            <div className="production-nav-icon">
                                {card.icon}
                            </div>

                            <div className="production-nav-content">
                                <h3>{card.title}</h3>
                                <p>{card.description}</p>
                            </div>

                            <span className="production-nav-arrow">→</span>
                        </Link>
                    ))}

                </div>
            </section>

        </main>
    );
}

export default ProductionDetails;
