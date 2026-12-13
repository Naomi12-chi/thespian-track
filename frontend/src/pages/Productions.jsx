
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../Productions.css";
import { getMyProductions } from "../services/productionService";

const filters = ["All", "Planning", "Active", "Completed", "Archived"];

function ProductionCard({ production, getStatusLabel }) {
    const [imageFailed, setImageFailed] = useState(false);

    const status = production.status?.toLowerCase() || "planning";

    return (
        <article className="production-card">
            {/* IMAGE AND STATUS */}
            <div className="production-card-media">
                {production.coverImage && !imageFailed ? (
                    <img
                        src={production.coverImage}
                        alt={production.title || "Theatre production"}
                        className="production-card-image"
                        onError={() => setImageFailed(true)}
                    />
                ) : (
                    <div className="production-image-placeholder">
                        <span className="theatre-mask-icon" aria-hidden="true">
                            🎭
                        </span>
                        <span className="placeholder-text">
                            THESPIAN TRACK
                        </span>
                    </div>
                )}

                <span className={`production-status ${status}`}>
                    {getStatusLabel(production.status || "Planning")}
                </span>
            </div>

            {/* CARD CONTENT */}
            <div className="production-card-body">
                <span className="production-category">
                    THEATRE PRODUCTION
                </span>

                <h3 title={production.title}>
                    {production.title || "Untitled Production"}
                </h3>

                <p className="production-author">
                    {production.playwright ||
                        production.author ||
                        "Playwright not specified"}
                </p>

                <p className="production-description">
                    {production.description || "No production description available."}
                </p>

                <div className="production-details">
                    <div>
                        <span>Level</span>
                        <strong>{production.level || "Not specified"}</strong>
                    </div>

                    <div>
                        <span>Academic Session</span>
                        <strong>
                            {production.academicSession || "Not specified"}
                        </strong>
                    </div>
                </div>

                <div className="production-card-footer">
                    <Link
                        to={`/productions/${production._id}`}
                        className="view-production-btn"
                    >
                        View Production <span>→</span>
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default function Productions() {
    const [activeFilter, setActiveFilter] = useState("All");
    const [searchTerm, setSearchTerm] = useState("");

    const [productions, setProductions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProductions = async () => {
            try {
                const data = await getMyProductions();
                setProductions(data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProductions();
    }, []);

    const filteredProductions = productions.filter((production) => {
        const matchesFilter =
            activeFilter === "All" ||
            production.status?.toLowerCase() === activeFilter.toLowerCase();

        const matchesSearch = (production.title || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        return matchesFilter && matchesSearch;
    });

    const getStatusLabel = (status) => {
        if (!status) return "Planning";

        return status.charAt(0).toUpperCase() + status.slice(1);
    };

    return (
        <main className="productions-page">

            {/* PAGE HEADER */}
            <section className="productions-header">
                <div>
                    <span className="page-eyebrow">THESPIAN TRACK</span>
                    <h1>Productions</h1>
                    <p>
                        Discover, create and manage theatre productions
                        within your department.
                    </p>
                </div>

                <div className="productions-header-actions">
                    <Link
                        to="/productions/create"
                        className="create-production-btn"
                    >
                        <span>+</span> Create Production
                    </Link>
                </div>
            </section>

            {/* LOADING AND ERROR STATES */}
            {loading ? (
                <p className="productions-message">Loading productions...</p>
            ) : error ? (
                <p className="productions-message productions-error">
                    {error}
                </p>
            ) : (
                <>
                    {/* PRODUCTION SUMMARY */}
                    <section className="production-summary">
                        <div className="summary-card">
                            <span className="summary-label">
                                Total Productions
                            </span>
                            <h2>{productions.length}</h2>
                        </div>

                        <div className="summary-card">
                            <span className="summary-label">Planning</span>
                            <h2>
                                {productions.filter(
                                    (production) =>
                                        production.status?.toLowerCase() === "planning"
                                ).length}
                            </h2>
                        </div>

                        <div className="summary-card">
                            <span className="summary-label">Active</span>
                            <h2>
                                {productions.filter(
                                    (production) =>
                                        production.status?.toLowerCase() === "active"
                                ).length}
                            </h2>
                        </div>

                        <div className="summary-card">
                            <span className="summary-label">Completed</span>
                            <h2>
                                {productions.filter(
                                    (production) =>
                                        production.status?.toLowerCase() === "completed"
                                ).length}
                            </h2>
                        </div>
                    </section>

                    {/* PRODUCTION CONTROLS */}
                    <section className="production-controls">
                        <div className="production-section-heading">
                            <div>
                                <h2>All Productions</h2>
                                <p>
                                    Explore the theatre productions available.
                                </p>
                            </div>
                        </div>

                        <div className="production-toolbar">
                            <div className="production-search">
                                <span>⌕</span>
                                <input
                                    type="text"
                                    placeholder="Search productions..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                />
                            </div>

                            <div
                                className="production-filters"
                                aria-label="Filter productions by status"
                            >
                                {filters.map((filter) => (
                                    <button
                                        type="button"
                                        key={filter}
                                        className={
                                            activeFilter === filter ? "active" : ""
                                        }
                                        aria-pressed={activeFilter === filter}
                                        onClick={() => setActiveFilter(filter)}
                                    >
                                        {filter}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* PRODUCTION CARDS */}
                    <section className="production-grid">
                        {filteredProductions.length > 0 ? (
                            filteredProductions.map((production) => (
                                <ProductionCard
                                    key={production._id}
                                    production={production}
                                    getStatusLabel={getStatusLabel}
                                />
                            ))
                        ) : (
                            <div className="production-empty-state">
                                <h3>No productions found</h3>
                                <p>
                                    {productions.length === 0
                                        ? "You are not currently associated with any production."
                                        : "Try another search or select a different status filter."}
                                </p>
                            </div>
                        )}
                    </section>
                </>
            )}
        </main>
    );
}
