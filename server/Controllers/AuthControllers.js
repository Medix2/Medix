const userModel = require("../Models/UserModel")
const { hashPass, comparePass } = require("../Utils/AuthUtils");
const jsonwebtoken = require("jsonwebtoken");
const Subscription = require("../Models/SubscriptionModel");
const { calculateExpirationDate } = require("../Controllers/SubscriptionController");
const transporter = require("../Config/email");
require('dotenv').config();

// Function to send welcome email to the user
const sendWelcomeEmail = async (userEmail, username) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER, // Your application's email from .env
      to: userEmail,
      subject: 'Welcome to Our Portal!',
      html: `<p>Dear ${username},</p><p>Thank you for registering on Medix Prep Point.We're excited to provide you our services and turn your dreams into reality.<p> Feel free to explore and enjoy our Features.</p><br/>For any assistance , contact us on WhatsApp 0326-5590305. <br/>Best Regards, <br/>CEO Medix Prep Point</p>`,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Welcome email sent:', info.messageId);
  } catch (error) {
    console.error('Error sending welcome email:', error);
  }
};

// Function to send notification email to the admin
const sendAdminNotificationEmail = async (username, userEmail) => {
  try {
    const adminMailOptions = {
      from: process.env.EMAIL_USER, // Your application's email from .env
      to: process.env.ADMIN_EMAIL, // Admin's email from .env
      subject: 'New User Registration',
      html: `<p>A new user has registered on the portal:</p><ul><li>Username: ${username}</li><li>Email: ${userEmail}</li></ul>`,
    };

    const info = await transporter.sendMail(adminMailOptions);
    console.log('Admin notification email sent:', info.messageId);
  } catch (error) {
    console.error('Error sending admin notification email:', error);
  }
};


//========================Register===========================
const registerController = async (req, res) => {
  try {
    const { name, email, Phone, city, occupation, password, question, promo } = req.body;

    // Validations
    if (!name || !email || !password || !Phone || !city || !occupation || !question) {
      return res.status(400).send({ message: "All fields are required" });
    }

    // Existing user
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(200).send({
        success: false,
        message: "This email address has already been registered.",
      });
    }

    // Validate promo code if provided
    if (promo && promo.trim() !== '') {
      const PromoCode = require("../Models/PromoCodeModel");
      const validPromo = await PromoCode.findOne({ code: promo.toUpperCase(), active: true });
      if (!validPromo) {
        return res.status(400).send({
          success: false,
          message: "Invalid promo code. Please enter a valid code or leave the field blank.",
        });
      }
    }

    // Register password
    const hashedPass = await hashPass(password);

    // Find the default subscription
    const defaultSubscription = await Subscription.findOne({ isDefault: true });

    let subscriptions = [];
    let categoryIds = []; // Initialize categoryIds

    if (defaultSubscription) {
      // Calculate expiration date using the function
      const expirationDate = await calculateExpirationDate(defaultSubscription._id);

      subscriptions = [{
        subscriptionId: defaultSubscription._id,
        action: 'default_assigned',
        date: new Date(),
        expirationDate: expirationDate,
        active: true,
      }];

      // Fetch the subscription document to get the categories
      const subscriptionDocument = await Subscription.findById(defaultSubscription._id);

      if (subscriptionDocument && subscriptionDocument.categories) {
        categoryIds = subscriptionDocument.categories;
      }
    }

    const user = await userModel.create({
      name,
      email,
      Phone,
      city,
      occupation,
      password: hashedPass,
      question,
      promo,
      subscriptions: subscriptions,
      categories: categoryIds,
    });

    // Send welcome email to the user
    sendWelcomeEmail(user.email, user.name);

    // Send notification email to the admin
    sendAdminNotificationEmail(user.name, user.email);

    res.status(201).send({
      success: true,
      message: "User Registered Successfully.",
      user,
    });

  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, error: "Error in registration", error: error.message });
  }
};

//================================LOGIN====================================

const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;
    //validation
    if (!email && !password) {
      return res.status(404).send({
        success: false,
        message: "Invalid Email and Password",
      });
    }
    // check user
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "Email is not registered",
      });
    }
    const match = await comparePass(password, user.password);
    if (!match) {
      return res.status(200).send({
        success: false,
        message: "Invalid Password",
      });
    }
    // Token
    const token = await jsonwebtoken.sign(
      { _id: user._id },
      process.env.JWT_Token
    );
    res.status(200).send({
      success: true,
      message: "Login Successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.Phone,
        city: user.city,
        occupation: user.occupation,
        role: user.role,
        photo: user.photo,
        streak: user.streak,
        goals: user.goals || [],
        dreamColleges: user.dreamColleges || [],
        hasCompletedGoalSetup: user.hasCompletedGoalSetup || false,
      },
      token,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({ success: false, error: "Error in Login", error });
  }
};


//========================= Forget Password route===========================

const forgotPasswordController = async (req, res) => {
  try {
    const { email, question, newPassword } = req.body;
    if (!email) {
      res.status(400).send({ message: "Emai is required" });
    }
    if (!question) {
      res.status(400).send({ message: "Answer of the question is required" });
    }
    if (!newPassword) {
      res.status(400).send({ message: "New Password is required" });
    }
    //check
    const user = await userModel.findOne({ email, question });
    //validation
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "Wrong Email Or Answer",
      });
    }
    const hashed = await hashPass(newPassword);
    await userModel.findByIdAndUpdate(user._id, { password: hashed });
    res.status(200).send({
      success: true,
      message: "Password Reset Successfully",
    });
  } catch (error) {
    console.log(error);
    res
      .status(500)
      .send({ success: false, error: "Something went wrong", error });
  }
};

//========================= Test route===========================
const testController = (req, res) => {
  res.send("protected route");
};


//update prfole
const updateProfileController = async (req, res) => {
  try {
    const { name, email, password, city, Phone, occupation, question } = req.body;
    const user = await userModel.findById(req.user._id);
    //password
    if (password && password.length < 6) {
      return res.json({ error: "Passsword is required and 6 character long" });
    }
    const hashedPassword = password ? await hashPass(password) : undefined;
    const updatedUser = await userModel.findByIdAndUpdate(
      req.user._id,
      {
        name: name || user.name,
        password: hashedPassword || user.password,
        Phone: Phone || user.Phone,
        city: city || user.city,
        occupation: occupation || user.occupation,
        question: question || user.question,
        email: email || user.email,
      },
      { new: true }
    );
    res.status(200).send({
      success: true,
      message: "Profile Updated SUccessfully",
      updatedUser,
    });
  } catch (error) {
    console.log(error);
    res.status(400).send({
      success: false,
      message: "Error WHile Update profile",
      error,
    });
  }
};

// Get all users categorized by role (Admin only)
const getUsersByRoleController = async (req, res) => {
  try {
    const users = await userModel
      .find()
      .select("-password")
      .populate({
        path: "subscriptions.subscriptionId",
      });

    const admins = users.filter((user) => user.role === 1);
    const students = users.filter((user) => user.role === 0);

    res.status(200).json({
      success: true,
      message: "Users categorized successfully",
      data: {
        admins,
        students,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching users",
      error,
    });
  }
};


const getUserById = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await userModel.findById(userId).populate('subscriptions.subscriptionId');
    if (!user) {
      return res.status(404).send({ success: false, message: "User not found" });
    }
    res.status(200).send({ success: true, user });
  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, error: "Error in getting user" });
  }
};

// Get total count of registered students (Public)
const getTotalUsersController = async (req, res) => {
  try {
    const studentCount = await userModel.countDocuments({ role: 0 }); // Role 0 = Student
    res.status(200).json({ success: true, count: studentCount });
  } catch (error) {
    console.error("Error fetching total students:", error);
    res.status(500).json({ success: false, message: "Error fetching student count" });
  }
};

// Get Leaderboard (Public Sneak Peek)
// Fetching top students based on total score in test attempts
const getLeaderboardController = async (req, res) => {
  try {
    // Get limit from query parameter, default to 10
    const limit = parseInt(req.query.limit) || 10;

    // Aggregate to calculate total score per user from TestAttempt collection
    // This assumes TestAttempt model has 'user' and 'score' fields
    const TestAttempt = require("../Models/TestAttemptModel");

    const leaderboard = await TestAttempt.aggregate([
      {
        $group: {
          _id: "$user",
          totalScore: { $sum: "$score" },
          testsTaken: { $sum: 1 }
        }
      },
      { $sort: { totalScore: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: "users", // Ensure this matches your User collection name in MongoDB
          localField: "_id",
          foreignField: "_id",
          as: "userDetails"
        }
      },
      { $unwind: "$userDetails" },
      {
        $project: {
          _id: 1,
          name: "$userDetails.name",
          totalScore: 1,
          testsTaken: 1
        }
      }
    ]);

    res.status(200).json({ success: true, leaderboard });
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    res.status(500).json({ success: false, message: "Error fetching leaderboard" });
  }
};

// Update User Streak
const updateStreakController = async (req, res) => {
  try {
    const user = await userModel.findById(req.user._id);
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    if (user.lastActiveDate !== today) {
      user.streak += 1;
      user.lastActiveDate = today;
      await user.save();
    }

    res.status(200).json({ success: true, streak: user.streak, lastActiveDate: user.lastActiveDate });
  } catch (error) {
    console.error("Error updating streak:", error);
    res.status(500).json({ success: false, message: "Error updating streak" });
  }
};

// Upload Profile Picture
const uploadProfileController = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const userId = req.user._id;
    // Construct the URL to access the uploaded file
    // Assuming 'uploads' directory is served statically
    const photoUrl = `${process.env.dB_URL.includes("localhost") ? "http://localhost:5000" : ""}/uploads/${req.file.filename}`;

    // Since we are running locally, we need the full URL.
    // However, for portability, we typically store the relative path or serve it accordingly.
    // Let's store the full path for now or strictly the relative path if the frontend handles the base URL.
    // Given the setup, let's return the relative path accessbile via the static route.
    const relativePath = `/uploads/${req.file.filename}`;
    const fullPath = `${req.protocol}://${req.get('host')}${relativePath}`;

    await userModel.findByIdAndUpdate(userId, { photo: fullPath });

    res.status(200).json({
      success: true,
      message: "Profile picture updated successfully",
      photo: fullPath
    });
  } catch (error) {
    console.error("Error uploading profile picture:", error);
    res.status(500).json({ success: false, message: "Error uploading profile picture" });
  }
};

// ========================= Admin User Management =========================

// Update User by Admin (Admin only)
const updateUserByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, Phone, city, occupation } = req.body;

    const user = await userModel.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const updatedUser = await userModel.findByIdAndUpdate(
      id,
      {
        name: name || user.name,
        email: email || user.email,
        Phone: Phone || user.Phone,
        city: city || user.city,
        occupation: occupation || user.occupation,
      },
      { new: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: updatedUser
    });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ success: false, message: "Error updating user", error: error.message });
  }
};

// Delete User by Admin (Admin only)
const deleteUserByAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await userModel.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Prevent deleting admins
    if (user.role === 1) {
      return res.status(403).json({ success: false, message: "Cannot delete admin users" });
    }

    await userModel.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ success: false, message: "Error deleting user", error: error.message });
  }
};

// Get User Attempt Stats (for Manage Students total attempts)
const getUserAttemptStats = async (req, res) => {
  try {
    const { id } = req.params;

    // Import attempt models
    const PreparationAttempt = require("../Models/PreparationAttemptModel");
    const TestAttempt = require("../Models/TestAttemptModel");
    const QuizAttempt = require("../Models/QuizAttemptModel");

    // Count attempts from all attempt types
    const [prepCount, testCount, quizCount] = await Promise.all([
      PreparationAttempt.countDocuments({ user: id }),
      TestAttempt.countDocuments({ user: id }),
      QuizAttempt.countDocuments({ user: id })
    ]);

    // Calculate total MCQs attempted (sum of totalMcqs from each attempt)
    const prepAttempts = await PreparationAttempt.find({ user: id }).select('totalMcqs');
    const testAttempts = await TestAttempt.find({ user: id }).select('totalMcqs');
    const quizAttempts = await QuizAttempt.find({ user: id }).select('totalMcqs');

    const totalMcqs = [
      ...prepAttempts.map(a => a.totalMcqs || 0),
      ...testAttempts.map(a => a.totalMcqs || 0),
      ...quizAttempts.map(a => a.totalMcqs || 0)
    ].reduce((sum, val) => sum + val, 0);

    res.status(200).json({
      success: true,
      totalAttempts: totalMcqs,
      attemptBreakdown: {
        preparation: prepCount,
        test: testCount,
        quiz: quizCount
      }
    });
  } catch (error) {
    console.error("Error getting user attempt stats:", error);
    res.status(500).json({ success: false, message: "Error getting attempt stats", error: error.message });
  }
};

// Update Student Goals
const updateStudentGoals = async (req, res) => {
  try {
    const { goals, dreamColleges } = req.body;
    const userId = req.user._id;

    // Allow empty goals (skip scenario) — just mark as completed
    if (!goals || !Array.isArray(goals)) {
      return res.status(400).json({
        success: false,
        message: "Goals must be an array"
      });
    }

    // Validate goal values if any are provided
    if (goals.length > 0) {
      const validGoals = ['MDCAT', 'NUMS', 'ARMY TESTS', 'OTHERS'];
      const invalidGoals = goals.filter(g => !validGoals.includes(g));
      if (invalidGoals.length > 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid goal selection"
        });
      }
    }

    // dreamColleges is optional — non-MDCAT goals won't have any
    const cleanColleges = Array.isArray(dreamColleges)
      ? dreamColleges.filter(c => c && c.trim())
      : [];

    // Update user
    const updatedUser = await userModel.findByIdAndUpdate(
      userId,
      {
        goals,
        dreamColleges: cleanColleges,
        hasCompletedGoalSetup: true
      },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Goals updated successfully!",
      user: updatedUser
    });

  } catch (error) {
    console.error("Error updating student goals:", error);
    res.status(500).json({
      success: false,
      message: "Error updating goals",
      error: error.message
    });
  }
};

module.exports = {
  loginController,
  registerController,
  testController,
  forgotPasswordController,
  updateProfileController,
  getUsersByRoleController,
  getUserById,
  getTotalUsersController,
  getLeaderboardController,
  updateStreakController,
  uploadProfileController,
  updateUserByAdmin,
  deleteUserByAdmin,
  getUserAttemptStats,
  updateStudentGoals
};