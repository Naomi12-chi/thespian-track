
import logo from "../../assets/thespianLogo.png";
import {useNavigate} from "react-router-dom"
export default function NavBar() {


    const navigate = useNavigate()
        const signIn = () => {
        navigate("/signIn");
    };

    return (
        <nav className="navbar">

            <a href="#home" className="navbar-brand">
                <img
                    src={logo}
                    alt="Thespian Track logo"
                    className="navbar-logo"
                />

                <h1 className="navbar-title">
                    THESPIAN TRACK
                </h1>
            </a>

            <div className="navbar-links">
                <a href="#features" className="navbar-link">Features</a>
                <a href="#about" className="navbar-link">About</a>
                <a href="#contact" className="navbar-link">Contact</a>
            </div>

            <div className="navbar-actions">
                <button
                    type="button"
                    className="navbar-signin"
                    onClick={signIn}
                >
                    Sign In
                </button>
            </div>

        </nav>
    );
}
