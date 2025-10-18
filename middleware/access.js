function isAdmin(req, res, next) {
    // to check if the user has logged in
  if (!req.session.user) {
    return res.redirect('/login');
  }

  // checking the role of the logged in user in the login session
  if (req.session.user.role !== "admin") {
    return res.status(403).send("⛔ Access Denied: Admins only!");
  }

  next();
}

module.exports = isAdmin;
