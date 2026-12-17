
import {
    CheckCircle,
    FileText,
    Heart,
    ShieldCheck,
    Target,
    Users
} from "lucide-react";

function About() {
  return (
    <div className="about-page">

      <section className="about-hero">
        <span>ABOUT OUR PLATFORM</span>
        <h1>Building Better Communities Together</h1>
        <p>
          CivicConnect is a smart public problem reporting
          and management platform that connects citizens
          with their communities.
        </p>
      </section>

      <section className="about-content">

        <div className="about-text">
          <h2>What is CivicConnect?</h2>

          <p>
            CivicConnect provides a simple way for citizens
            to report public problems such as damaged roads,
            waste accumulation, drainage issues and broken
            street lights.
          </p>

          <p>
            Citizens can submit reports, provide location
            details, upload images and track the progress
            of reported problems.
          </p>
        </div>

        <div className="about-icon">
          <ShieldCheck size={100} />
        </div>

      </section>

      <section className="about-features">

        <div className="feature-card">
          <Target size={35} />
          <h3>Our Mission</h3>
          <p>
            To make public problem reporting easier,
            faster and more accessible for everyone.
          </p>
        </div>

        <div className="feature-card">
          <Heart size={35} />
          <h3>Our Vision</h3>
          <p>
            To build cleaner, safer and more responsible
            communities through citizen participation.
          </p>
        </div>

        <div className="feature-card">
          <Users size={35} />
          <h3>Community First</h3>
          <p>
            We believe every citizen deserves a voice
            in improving their local community.
          </p>
        </div>

      </section>

      <section className="about-how">
        <h2>How CivicConnect Works</h2>

        <div className="how-grid">

          <div>
            <FileText size={30} />
            <h3>1. Report</h3>
            <p>Submit a public problem with its details.</p>
          </div>

          <div>
            <Users size={30} />
            <h3>2. Review</h3>
            <p>Reports can be reviewed by the responsible authority.</p>
          </div>

          <div>
            <CheckCircle size={30} />
            <h3>3. Resolve</h3>
            <p>Track progress toward resolving the problem.</p>
          </div>

        </div>
      </section>

    </div>
  );
}

export default About;
