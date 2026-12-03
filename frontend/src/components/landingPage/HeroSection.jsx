
import HeroImage from "../../assets/Classic Velvet Theater Stage.png";
import { Link, useNavigate } from "react-router-dom"

export default function HeroSection() {
    const navigate = useNavigate()
    const getStarted = () => {
        console.log("Explore Thespian Track");
    };

    const signIn = () => {
        navigate("/signIn");
    };

    return (
        <section
            className="hero-section"
            id="home"
            style={{ backgroundImage: `url("${HeroImage}")` }}
        >
            <div className="hero-overlay"></div>

            <div className="hero-content">

                <div className="hero-tagline">
                    <span>THEATRE PRODUCTION MANAGEMENT</span>
                    <span className="tagline-line"></span>
                </div>

                <h1 className="hero-title">
                    Where Every
                    <br />
                    Production Comes
                    <br />
                    <span>Together.</span>
                </h1>

                <p className="hero-description">
                    From the first rehearsal to the final curtain, bring
                    your cast, directors and production team together
                    in one organised space.
                </p>

                <div className="hero-actions">
                    <button
                        type="button"
                        className="hero-primary-btn"
                        onClick={getStarted}
                    >
                        Explore Thespian Track
                        <span>→</span>
                    </button>

                    <button
                        type="button"
                        className="navbar-signin"
                        onClick={signIn}
                    >
                        Sign In
                    </button>
                </div>

            </div>
        </section>
    );
}
