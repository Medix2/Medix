import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const Spinner = ({ path = "login" }) => {
  const [count, setCount] = useState(3);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const interval = setInterval(() => {
      setCount((prevValue) => --prevValue);
    }, 1000);

    count === 0 &&
      navigate(`/`, {
        state: location.pathname,
      });

    return () => clearInterval(interval);
  }, [count, navigate, location, path]);

  return (
    <div
      className="d-flex flex-column justify-content-center align-items-center vh-100"
    >
      <div className="spinner-container">
        <div className="spinner-circle circle-1"></div>
        <div className="spinner-circle circle-2"></div>
        <div className="spinner-circle circle-3"></div>
      </div>
      <h2 className="sub-heading-color mt-3">
        Redirecting in <span className="fw-bold">{count}</span> second
        {count !== 1 && "s"}...
      </h2>
    </div>
  );
};

export default Spinner;