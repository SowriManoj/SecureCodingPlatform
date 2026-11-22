import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function Certificate() {
  const navigate = useNavigate();
  const location = useLocation();

  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Download / Save certificate as PDF
  const downloadCertificate = () => {
    window.print();
  };

  // Share certificate
  const shareCertificate = async () => {
    if (!certificate) {
      return;
    }

    const shareText = `
I completed the Secure Coding Training module:

${certificate.course_title}

Immediate Assessment: ${certificate.immediate_score}%
Delayed Assessment: ${certificate.delayed_score}%
Retained Capability: ${certificate.retention_percentage}%

Certificate ID: ${certificate.certificate_id}
Completion Date: ${certificate.completion_date}
    `.trim();

    // Native share support
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Secure Coding Training Certificate",
          text: shareText,
        });
      } catch (error) {
        // User cancelled sharing
        console.log("Share cancelled.");
      }
    } else {
      // Clipboard fallback
      try {
        await navigator.clipboard.writeText(shareText);

        alert(
          "Certificate details copied to clipboard."
        );
      } catch (error) {
        console.error(
          "Clipboard error:",
          error
        );

        alert(
          "Unable to share certificate details."
        );
      }
    }
  };

  useEffect(() => {
    const fetchCertificate = async () => {
      const email = localStorage.getItem("userEmail");

      const params = new URLSearchParams(
        location.search
      );

      const module =
        params.get("module") ||
        "authentication-authorization";

      if (!email) {
        setError(
          "User information not found. Please login again."
        );

        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/certificates/?email=${encodeURIComponent(
            email
          )}&module=${encodeURIComponent(module)}`
        );

        const data = await response.json();

        if (!response.ok) {
          setError(
            data.error ||
              data.message ||
              "Unable to generate certificate."
          );

          setLoading(false);
          return;
        }

        setCertificate(data);
      } catch (error) {
        console.error(
          "Certificate error:",
          error
        );

        setError(
          "Unable to connect to the Django server."
        );
      }

      setLoading(false);
    };

    fetchCertificate();
  }, [location]);

  // Loading screen
  if (loading) {
    return (
      <div className="page">
        <Navbar />

        <main className="container">
          <div className="card">
            <h2>
              Generating Certificate...
            </h2>

            <p>
              Please wait while your certificate
              is being prepared.
            </p>
          </div>
        </main>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="page">
        <Navbar />

        <main className="container">
          <div className="card">

            <h2>
              Certificate Not Available
            </h2>

            <p>{error}</p>

            <div className="module-actions">

              <button
                className="primary-btn"
                onClick={() =>
                  navigate("/dashboard")
                }
              >
                Back to Dashboard
              </button>

            </div>

          </div>
        </main>
      </div>
    );
  }

  // Certificate
  return (
    <div className="page">

      <Navbar />

      <main className="container">

        <div className="certificate">

          <div className="certificate-inner">

            <p className="certificate-heading">
              SECURE CODING TRAINING
            </p>

            <h1>
              Certificate of Completion
            </h1>

            <p className="certificate-text">
              This certificate is awarded to
            </p>

            <h2 className="certificate-name">
              {certificate.student_name}
            </h2>

            <p className="certificate-text">
              for successfully completing the
              secure coding training module
            </p>

            <h2 className="certificate-course">
              {certificate.course_title}
            </h2>

            {/* Assessment Results */}
            <div className="certificate-results">

              <div>
                <span>
                  Immediate Assessment
                </span>

                <strong>
                  {certificate.immediate_score}%
                </strong>
              </div>

              <div>
                <span>
                  Delayed Assessment
                </span>

                <strong>
                  {certificate.delayed_score}%
                </strong>
              </div>

              <div>
                <span>
                  Retained Capability
                </span>

                <strong>
                  {certificate.retention_percentage}%
                </strong>
              </div>

            </div>

            {/* Certificate Details */}
            <div className="certificate-details">

              <p>
                <strong>
                  Certificate ID:
                </strong>{" "}
                {certificate.certificate_id}
              </p>

              <p>
                <strong>
                  Completion Date:
                </strong>{" "}
                {certificate.completion_date}
              </p>

            </div>

            <p className="certificate-footer">
              Secure Coding Training Platform
            </p>

          </div>

        </div>

        {/* Certificate Actions */}
        <div className="certificate-actions">

          <button
            className="primary-btn"
            onClick={downloadCertificate}
          >
            Download Certificate
          </button>

          <button
            className="secondary-btn"
            onClick={shareCertificate}
          >
            Share Certificate
          </button>

          <button
            className="secondary-btn"
            onClick={() =>
              navigate("/dashboard")
            }
          >
            Back to Dashboard
          </button>

        </div>

      </main>

    </div>
  );
}

export default Certificate;