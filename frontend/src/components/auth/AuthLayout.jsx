
import { Link } from "react-router-dom";
import "../../AuthLayout.css";

function AuthLayout({ children }) {
    return (
        <main className="auth-page">

            <div className="auth-container">

                <Link to="/" className="auth-brand">
                    THESPIAN TRACK
                </Link>

                <div className="auth-content">
                    {children}
                </div>

            </div>

        </main>
    );
}

export default AuthLayout;
