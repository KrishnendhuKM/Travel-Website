// models/Booking.js
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true }, // must store JWT id
    userEmail: { type: String },
    tourName: { type: String, required: true },
    fullName: { type: String, required: true },
    guestSize: { type: Number, required: true },
    phone: { type: Number, required: true },
    bookAt: { type: Date, required: true },
    isCancelled: { type: Boolean, default: false },
    cancelReason: { type: String, default: "" },
    cancelledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);
