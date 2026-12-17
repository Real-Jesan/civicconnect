import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

const staffAccounts = [
  {
    name: "System Administrator",
    email: "admin@civicconnect.com",
    password: process.env.SEED_ADMIN_PASSWORD || "Admin@12345",
    role: "Admin",
    department: "",
  },
  {
    name: "Roads Authority",
    email: "roads@civicconnect.com",
    password: process.env.SEED_AUTHORITY_PASSWORD || "Road@12345",
    role: "Authority",
    department: "Roads Department",
  },
  {
    name: "Waste Authority",
    email: "waste@civicconnect.com",
    password: process.env.SEED_AUTHORITY_PASSWORD || "Waste@12345",
    role: "Authority",
    department: "Waste Management Department",
  },
  {
    name: "Electricity Authority",
    email: "electricity@civicconnect.com",
    password: process.env.SEED_AUTHORITY_PASSWORD || "Electric@12345",
    role: "Authority",
    department: "Electricity Department",
  },
  {
    name: "Drainage Authority",
    email: "drainage@civicconnect.com",
    password: process.env.SEED_AUTHORITY_PASSWORD || "Drain@12345",
    role: "Authority",
    department: "Drainage Department",
  },
  {
    name: "Water Supply Authority",
    email: "water@civicconnect.com",
    password: process.env.SEED_AUTHORITY_PASSWORD || "Water@12345",
    role: "Authority",
    department: "Water Supply Department",
  },
  {
    name: "Public Works Authority",
    email: "works@civicconnect.com",
    password: process.env.SEED_AUTHORITY_PASSWORD || "Works@12345",
    role: "Authority",
    department: "Public Works Department",
  },
];

const seedUsers = async () => {
  try {
    await connectDB();

    for (const account of staffAccounts) {
      const existing = await User.findOne({ email: account.email });
      if (existing) {
        console.log(`Skipped (already exists): ${account.email}`);
      } else {
        await User.create(account);
        console.log(`Created ${account.role}: ${account.email}`);
      }
    }

    console.log("Staff seeding completed!");
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exit(1);
  }
};

seedUsers();