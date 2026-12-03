import FeatureSection from "../components/landingPage/FeatureCard";
import HeroSection from "../components/landingPage/HeroSection";
import NavBar from "../components/landingPage/Navbar";
import About from "../components/landingPage/HowItWorks";
import ContactUs from "../components/landingPage/CTASection";

export default function LandingPage() {
    return (
        <div>
            <NavBar />
            <HeroSection />
            <FeatureSection />
            <About />
            <ContactUs />
        </div>
    )
}