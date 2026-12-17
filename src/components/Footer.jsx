
import { Camera, Globe, Mail, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">

        <div className="footer-brand">
          <h2>
            <ShieldCheck size={25} />
            CivicConnect
          </h2>

          <p>
            Smart Public Problem Reporting and Management System.
            Together, we can build cleaner, safer and better communities.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/issues">All Issues</Link>
          <Link to="/report">Report Problem</Link>
          <Link to="/about">About Us</Link>
        </div>

        <div className="footer-contact">
          <h3>Contact Us</h3>

          <p>
            <Mail size={16} />
            support@civicconnect.com
          </p>

          <div className="social-links">
            <Globe size={20} />
            <Camera size={20} />
          </div>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 CivicConnect. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
