const jwt = require("jsonwebtoken");

const authMiddleware = async (req, res, next) => {
  try {
    const models = req.app.get("models");
    const { User, Organisation } = models;

    // Read token from header
    const authHeader = req.header("Authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        error: "Access denied. No token provided.",
      });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        error: "Invalid or expired token.",
      });
    }

    // Fetch user with organisation
    const user = await User.findByPk(decoded.userId, {
      include: [
        {
          model: Organisation,
          attributes: ["id", "name"],
        },
      ],
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Invalid token. User not found.",
      });
    }

    // Attach authenticated user info
    req.user = user;
    req.organisation_id = user.organisation_id;

    next();
  } catch (error) {
    console.error("Auth middleware error:", error);

    return res.status(500).json({
      success: false,
      error: "Authentication error.",
    });
  }
};

module.exports = authMiddleware;
