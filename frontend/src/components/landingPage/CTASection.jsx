
export default function ContactUs() {
    return (
        <section className="contact-section" id="contact">

            <div className="contact-container">

                {/* Section Introduction */}
                <div className="contact-header">
                    <h2 className="contact-eyebrow">
                        GET IN TOUCH
                    </h2>

                    <h1 className="contact-title">
                        We'd Love to Hear From You.
                    </h1>

                    <p className="contact-description">
                        Have questions about Thespian Track, need
                        assistance, or interested in introducing the
                        platform to your institution? Reach out to us.
                        We're happy to help.
                    </p>
                </div>

                {/* Contact Categories */}
                <div className="contact-options">

                    <article className="contact-option">
                        <h3 className="contact-option-title">
                            General Enquiries
                        </h3>

                        <p className="contact-option-description">
                            Learn more about Thespian Track and how
                            it can support your productions.
                        </p>
                    </article>

                    <article className="contact-option">
                        <h3 className="contact-option-title">
                            Institutional Enquiries
                        </h3>

                        <p className="contact-option-description">
                            Explore how Thespian Track can support
                            your theatre department, school or
                            organisation.
                        </p>
                    </article>

                    <article className="contact-option">
                        <h3 className="contact-option-title">
                            Technical Support
                        </h3>

                        <p className="contact-option-description">
                            Need help accessing or using the
                            platform? Let us know.
                        </p>
                    </article>

                </div>

            </div>

        </section>
    );
}
