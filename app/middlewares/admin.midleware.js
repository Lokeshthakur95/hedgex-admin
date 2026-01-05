const Admin = require("../modals/admin.modal");

async function adminAuth(req, res, next) {
  try {
    // express-jwt puts decoded token here
    if (!req.auth || !req.auth.id) {
      return res.status(401).json({ message: "Unauthorized admin" });
    }

    const admin = await Admin.findById(req.auth.id).select("-password");

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    req.admin = admin;          // full admin object
    req.adminId = admin._id;    // shortcut id

    next();
  } catch (err) {
    console.error("adminAuth error:", err);
    return res.status(401).json({ message: "Admin authentication failed" });
  }
}

module.exports = { adminAuth };
