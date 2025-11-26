//booking.js
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: String
    },
    userEmail: {
      type: String,
    },
    tourName:{
        type:String,
        require:true,
    },
    fullName: {
      type: String,
      required: true,
    },
    guestSize:{
        type:Number,
        required:true
    },
    phone:{
        type:Number,
        required:true
    },
    bookAt:{
        type:Date,
        required:true
    },
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);
//--------------------------------------------------------->
//routes->bookings.js
// backend/routes/bookings.js
import express from "express";
import {
  createBooking,
  getAllBooking,
  getBooking,
  getBookingsByUser,
} from "../controllers/bookingController.js";
import verifyToken, { verifyAdmin, verifyUser } from "../utils/verifyToken.js";

const router = express.Router();

// create booking (any authenticated user)
router.post("/", verifyToken, createBooking);

// get bookings for current user
router.get("/user", verifyToken, getBookingsByUser);

// get single booking (user or admin - existing behavior)
router.get("/:id", verifyUser, getBooking);

// get all bookings (admin)
router.get("/", verifyAdmin, getAllBooking);

export default router;
//-------------------------------------------------->
//MyBooking.jsx
// src/pages/MyBookings.jsx
import React, { useEffect, useState, useContext } from "react";
import { Container } from "reactstrap";
import { AuthContext } from "../context/AuthContext";
import { BASE_URL } from "../utils/config";
import MyBookingCard from "../components/Booking/MyBookingCard";

const MyBookings = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${BASE_URL}/booking/user`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include", // important to send cookie with token
        });

        const text = await res.text();
        let data = null;
        try { data = JSON.parse(text); } catch (e) { data = null; }

        if (!res.ok) {
          const msg = data?.message || text || `Status ${res.status}`;
          throw new Error(msg);
        }

        setBookings(data?.data || []);
      } catch (err) {
        console.error("MyBookings fetch error:", err);
        setError(err.message || " bookings");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user]);

  return (
    <Container style={{ padding: "24px 0" }}>
      <h2>My Bookings</h2>
      {loading && <p>Loading your bookings...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {!loading && bookings.length === 0 && <p>You have no bookings yet.</p>}
      {!loading && bookings.length > 0 && (
        <div style={{ marginTop: 12 }}>
          {bookings.map((b) => (
            <MyBookingCard key={b._id} booking={b} />
          ))}
        </div>
      )}
    </Container>
  );
};

export default MyBookings;
//------------------------------------------------>
//verifyToken.js
import jwt from "jsonwebtoken";

/**
 * verifyToken middleware:
 * - checks cookie "accessToken"
 * - falls back to Authorization: Bearer <token>
 * - verifies using process.env.JWT_SECRET_KEY
 */
const verifyToken = (req, res, next) => {
  try {
    // try cookie first
    let token = req.cookies && req.cookies.accessToken;

    // fallback to Authorization header
    if (!token) {
      const authHeader = req.headers.authorization || "";
      if (authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
      }
    }

    if (!token) {
      return res
        .status(401)
        .json({ success: false, msg: "Access denied. No token provided" });
    }

    const secret = process.env.JWT_SECRET_KEY || process.env.SECRET_KEY;

    jwt.verify(token, secret, (err, user) => {
      if (err) {
        console.error("JWT verify error:", err.message);
        return res
          .status(401)
          .json({ success: false, message: "Token is invalid" });
      }

      // attach user payload to request
      req.user = user;
      next();
    });
  } catch (err) {
    console.error("verifyToken exception:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const verifyUser = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.id === req.params.id || req.user.role === "admin") {
      next();
    } else {
      return res
        .status(401)
        .json({ success: false, message: "You're not authorized to access" });
    }
  });
};

export const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.role === "admin") {
      next();
    } else {
      return res
        .status(401)
        .json({ success: false, msg: "You're not authorized" });
    }
  });
};

export default verifyToken;
//------------------------------------------------------->
//authcontroller.js
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// user registration
export const register = async (req, res) => {
  try {
    // hashing password
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(req.body.password, salt);

    const newUser = new User({
      username: req.body.username,
      email: req.body.email,
      password: hash,
      photo: req.body.photo,
    });

    await newUser.save();

    res.status(200).json({ success: true, message: "Successfully created" });
  } catch (err) {
    console.error("Register error:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to create. Try again" });
  }
};

// user login
export const login = async (req, res) => {
  const email = req.body.email;

  try {
    const user = await User.findOne({ email });

    // if user doesn't exist
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // if user is exist then check the password or compare the password
    const checkCorrectPassword = await bcrypt.compare(
      req.body.password,
      user.password
    );

    // if password is incorrect
    if (!checkCorrectPassword) {
      return res
        .status(401)
        .json({ success: false, message: "Incorrect email or password" });
    }

    const { password, role, ...rest } = user._doc;

    // create jwt token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "15d" }
    );

    // set token in browser cookie (15 days)
    const cookieOptions = {
      httpOnly: true,
      maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days in ms
      sameSite: "lax", // safe default for local dev
      // secure: true, // uncomment in production with HTTPS
      path: "/",
    };

    res
      .cookie("accessToken", token, cookieOptions)
      .status(200)
      .json({
        token,
        data: { ...rest },
        role,
      });
  } catch (err) {
    console.error("Login error:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to login. Try again" });
  }
};
//------------------------------------------------------------------>
//bookingController.js
// backend/controllers/bookingController.js
import Booking from "../models/Booking.js";

// create new booking
export const createBooking = async (req, res) => {
  try {
    // Ensure the booking is associated with the logged-in user (do not trust client)
    if (req.user && req.user.id) {
      req.body.userId = req.user.id;
    }

    const newBooking = new Booking(req.body);
    const savedBooking = await newBooking.save();

    res.status(200).json({
      success: true,
      message: "Your tour is booked",
      data: savedBooking,
    });
  } catch (err) {
    console.error("Booking create error:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};


// get single booking
export const getBooking = async (req, res) => {
  const id = req.params.id;
  try {
    const book = await Booking.findById(id);
    res.status(200).json({
      success: true,
      message: "Booking found",
      data: book,
    });
  } catch (err) {
    res.status(404).json({ success: false, message: "Booking not found" });
  }
};

// get all bookings (admin)
export const getAllBooking = async (req, res) => {
  try {
    const books = await Booking.find({});
    res.status(200).json({
      success: true,
      message: "Bookings found",
      data: books,
    });
  } catch (err) {
    console.error("Booking list error:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// NEW: get bookings for current logged-in user
export const getBookingsByUser = async (req, res) => {
  try {
    // req.user is set by verifyToken middleware (payload contains id)
    const userId = req.user?.id;
    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized: user id missing" });
    }

    const bookings = await Booking.find({ userId }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      message: "User bookings fetched",
      data: bookings,
    });
  } catch (err) {
    console.error("Get user bookings error:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
//------------------------------------------------------>
//MyBookingCard.jsx
// src/components/Booking/MyBookingCard.jsx
import React from "react";

const MyBookingCard = ({ booking }) => {
  // booking fields based on your Booking model:
  // { userId, userEmail, tourName, fullName, phone, guestSize, bookAt, createdAt, ... }
  const { tourName, fullName, phone, guestSize, bookAt, createdAt } = booking;

  return (
    <div style={{
      border: "1px solid #e6e6e6",
      padding: "16px",
      marginBottom: "12px",
      borderRadius: "8px",
      background: "#fff",
      boxShadow: "0 1px 4px rgba(0,0,0,0.03)"
    }}>
      <h5 style={{ margin: 0 }}>{tourName}</h5>
      <div style={{ fontSize: 13, color: "#666", marginTop: 6 }}>
        Booked by: <strong>{fullName}</strong> • Phone: {phone}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
        <div>
          <div style={{ fontSize: 13, color: "#666" }}>Guests</div>
          <div style={{ fontWeight: 600 }}>{guestSize}</div>
        </div>
        <div>
          <div style={{ fontSize: 13, color: "#666" }}>Travel date</div>
          <div style={{ fontWeight: 600 }}>{bookAt ? new Date(bookAt).toLocaleDateString() : "-"}</div>
        </div>
        <div>
          <div style={{ fontSize: 13, color: "#666" }}>Booked on</div>
          <div style={{ fontWeight: 600 }}>{createdAt ? new Date(createdAt).toLocaleString() : "-"}</div>
        </div>
      </div>
    </div>
  );
};

export default MyBookingCard;
//------------------------------->