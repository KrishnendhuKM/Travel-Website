import React from "react";
import "../styles/home.css";     


import aboutImg from "../assets/images/login.png"; 
import worldImg from "../assets/images/world.png"; 

const About = () => {
  return (
    <section>
      {/* ----------------- HERO SECTION ----------------- */}
      <div className="hero__content">
        <h1>
          Discover the World with <span className="highlight">TravelGo</span>
        </h1>
        <p>
          Your trusted companion for unforgettable trips. Experience new cultures,
          beautiful landscapes, and breathtaking journeys with us.
        </p>
      </div>

      {/* -------------- MAIN ABOUT SECTION -------------- */}
      <div className="container" style={{ marginTop: "2rem" }}>
        <div className="row align-items-center">

          {/* LEFT IMAGE */}
          <div className="col-lg-6 col-md-6 col-sm-12">
            <img
              src={aboutImg}
              className="img-fluid"
              style={{ borderRadius: "20px", border: "1px solid #eee" }}
              alt="about"
            />
          </div>

          {/* RIGHT TEXT */}
          <div className="col-lg-6 col-md-6 col-sm-12">
            <h2 className="services__title">Who We Are</h2>
            <p className="mt-3">
              TravelWorld is a modern travel platform created to make exploring the
              world easier, safer, and more inspiring than ever before.
            </p>
            <p>
              Whether you’re planning your first solo trip, a family vacation, or a
              luxurious getaway, we bring destinations to life with curated tours,
              real experiences, and transparent pricing.
            </p>

            <h3 className="services__subtitle" style={{ marginTop: "1.5rem" }}>
              What We Offer
            </h3>
            <ul style={{ lineHeight: "2rem" }}>
              <li>✓ Expert-curated tours across top global destinations</li>
              <li>✓ Affordable travel packages with complete transparency</li>
              <li>✓ Secure hotel & flight bookings</li>
              <li>✓ 24/7 customer support</li>
              <li>✓ Personalized travel planning</li>
            </ul>
          </div>
        </div>
      </div>

      {/* ------------ EXPERIENCE / JOURNEY SECTION ------------ */}
      <div className="container" style={{ marginTop: "4rem" }}>
        <div className="experience__content">
          <h2>
            Our Journey & <span className="highlight">Experience</span>
          </h2>
          <p>
            For the past 10+ years, we’ve helped thousands of travelers discover
            new places with confidence and simplicity.
          </p>

          <div className="counter__wrapper d-flex align-items-center justify-content-between">
            <div className="counter__box">
              <span>10+</span>
              <h6>Years of Experience</h6>
            </div>
            <div className="counter__box">
              <span>25K+</span>
              <h6>Happy Travelers</h6>
            </div>
            <div className="counter__box">
              <span>120+</span>
              <h6>Destinations</h6>
            </div>
          </div>
        </div>
      </div>

      {/* ------------ OUR MISSION SECTION ------------ */}
      <div className="container" style={{ marginTop: "4rem", marginBottom: "3rem" }}>
        <div className="row align-items-center">

          <div className="col-lg-6">
            <h2 className="featured__tour-title">Our Mission</h2>
            <p style={{ marginTop: "1rem" }}>
              Our mission is simple — to make travel accessible to everyone.
              We believe that exploring the world should be joyful, enriching, 
              and stress-free. With carefully crafted experiences, verified guides,
              and trustworthy service, we aim to create meaningful memories for
              every traveler.
            </p>
          </div>

          <div className="col-lg-6">
            <img
              src={worldImg}
              alt="world"
              className="img-fluid"
              style={{ width: "100%", height: "300px", objectFit: "contain" }}
            />
          </div>

        </div>
      </div>
    </section>
  );
};

export default About;
