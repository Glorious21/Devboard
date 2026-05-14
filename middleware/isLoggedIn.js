
// middleware/isLoggedIn.js
export default function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) {    // passport adds this method automatically
    return next();                // user is logged in → continue to the route
  }
  req.flash('error', 'You must be logged in to do that');
  res.redirect('/auth/login');    // not logged in → send to login page
}