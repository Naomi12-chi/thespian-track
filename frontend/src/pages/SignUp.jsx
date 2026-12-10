
import AuthLayout from "../components/auth/AuthLayout";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import "../SignUp.css";
import { createAccount } from "../services/authService";

export default function SignUp() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        level: "",
        password: "",
        confirmPassword: ""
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

        if (formData.password !== formData.confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            const newAccount = await createAccount(
                formData.name,
                formData.level,
                formData.email,
                formData.password
            );

            console.log(newAccount);
            // alert(newAccount.message); // Removed alert, navigate instead
            navigate("/dashboard");
        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <div className="signup-form-container">

                <h1>Create Your Account</h1>

                <p>
                    Join Thespian Track and bring your theatre productions together.
                </p>

                <form className="signup-form" onSubmit={handleSubmit}>

                    <label htmlFor="name">Full Name</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        disabled={loading}
                    />

                    <label htmlFor="email">Email Address</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="Enter your email address"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        disabled={loading}
                    />

                    <label htmlFor="level">Academic Level</label>
                    <select
                        id="level"
                        name="level"
                        value={formData.level}
                        onChange={handleChange}
                        required
                        disabled={loading}
                    >
                        <option value="" disabled>
                            Select your academic level
                        </option>
                        <option value="100 Level">100 Level</option>
                        <option value="200 Level">200 Level</option>
                        <option value="300 Level">300 Level</option>
                        <option value="400 Level">400 Level</option>
                    </select>

                    <label htmlFor="password">Password</label>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        placeholder="Create a password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        disabled={loading}
                    />

                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        disabled={loading}
                    />

                    <button type="submit" disabled={loading} className={loading ? "loading" : ""}>
                        {loading ? (
                            <>
                                <span className="spinner" aria-hidden="true"></span>
                                <span className="button-text">Creating account...</span>
                            </>
                        ) : (
                            "Create Account"
                        )}
                    </button>

                </form>

                <p className="signin-redirect">
                    Already have an account?
                    <Link to="/signIn"> Sign In</Link>
                </p>

            </div>
        </AuthLayout>
    );
}
