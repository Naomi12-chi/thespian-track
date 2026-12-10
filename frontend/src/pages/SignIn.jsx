
import AuthLayout from "../components/auth/AuthLayout";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import "../SignIn.css";
import { login } from "../services/authService";

export default function SignIn() {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await login(
                formData.email,
                formData.password
            );

            // alert(response.message); // Removed alert, navigate instead

            // Navigate to dashboard after successful login
            navigate("/dashboard");

        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <div className="signin-form-container">

                <h1>Welcome Back</h1>

                <p>
                    Sign in to continue managing your productions and rehearsals.
                </p>

                <form className="signin-form" onSubmit={handleSubmit}>

                    <label htmlFor="email">
                        Email Address
                    </label>

                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        placeholder="Enter your email address"
                        required
                        onChange={handleChange}
                        disabled={loading}
                    />

                    <label htmlFor="password">
                        Password
                    </label>

                    <input
                        type="password"
                        id="password"
                        name="password"
                        value={formData.password}
                        placeholder="Enter your password"
                        required
                        onChange={handleChange}
                        disabled={loading}
                    />

                    <div className="signin-options">
                        <label>
                            <input type="checkbox" name="rememberMe" disabled={loading} />
                            Remember me
                        </label>

                        <Link to="/forgot-password">
                            Forgot password?
                        </Link>
                    </div>

                    <button type="submit" disabled={loading} className={loading ? "loading" : ""}>
                        {loading ? (
                            <>
                                <span className="spinner" aria-hidden="true"></span>
                                <span className="button-text">Signing in...</span>
                            </>
                        ) : (
                            "Sign In"
                        )}
                    </button>

                </form>

                <p className="signup-redirect">
                    Don't have an account?
                    <Link to="/signup"> Create an account</Link>
                </p>

            </div>
        </AuthLayout>
    );
}
