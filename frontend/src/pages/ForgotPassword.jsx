import { Link } from "react-router-dom";

function ForgotPassword() {

  const handleSubmit = (e) => {
    e.preventDefault();

    alert(
      "If the email is registered, a password reset link will be sent."
    );
  };

  return (
    <div className="login-page">
      <div className="login-box">

        <h1>Forgot Password?</h1>

        <p className="subtitle">
          Enter your registered email to reset your password.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            required
          />

          <button type="submit" className="primary-btn">
            Send Reset Link
          </button>

        </form>

        <p className="form-link">
          Remember your password?{" "}
          <Link to="/">
            Back to Login
          </Link>
        </p>

      </div>
    </div>
  );
}

export default ForgotPassword;
