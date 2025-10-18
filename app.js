const express = require('express');
const path = require('path');
const bcrypt = require('bcrypt');
const session = require('express-session'); 
const isAdmin = require('./middleware/access');
const Collection = require('./database/modal');
require('dotenv').config();

const PORT = process.env.PORT;
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

//  Add session config
app.use(
  session({
    secret: process.env.Secret, 
    resave: false,
    saveUninitialized: true,
    cookie:{maxAge:1000 * 60 * 3},
  })
);

// ===== ROUTES =====

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'signup.html'));
});

// Protected routes
app.get('/users', isAdmin, async (req, res) => {
  const data = await Collection.find();
  res.send(data);
});

app.get('/admin', isAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'admin.html'));
});

app.get('/add-user', isAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'add.html'));
});

// ===== SIGNUP =====
app.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;
  const registered = await Collection.findOne({ email });
  if (registered)
    return res.send("User or email is already registered, please try changing the email or try logging in");

  const hashed = await bcrypt.hash(password, 10);
  const data = { username, email, password: hashed, roles: "user" };
  await Collection.insertMany(data);
  res.redirect('/login');
});

// ===== LOGIN =====
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await Collection.findOne({ email });
    if (!user) {
      return res.sendFile(path.join(__dirname, 'views', 'wrong.html'));
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.sendFile(path.join(__dirname, 'views', 'wrong.html'));
    }

    // Saving login info in session
    req.session.user = {
      id: user._id,
      email: user.email,
      role: user.roles,
    };

    if (user.roles === "admin") {
      return res.redirect('/admin');
    } else {
      return res.sendFile(path.join(__dirname, 'views', 'home.html'));
    }
  } catch (err) {
    console.error(err);
  }
});

// ===== ADD USER =====
app.post('/add-user', isAdmin, async (req, res) => {
  const { username, email, password, roles } = req.body;
  try {
    const available = await Collection.findOne({ email });
    if (available) return res.send("The email exists in the database");

    const hashed = await bcrypt.hash(password, 10);
    const newUser = new Collection({ username, email, password: hashed, roles });
    await newUser.save();

    res.redirect('/admin');
  } catch (err) {
    console.error(err);
  }
});

// ===== LOGOUT =====
app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

app.listen(PORT, () => {
  console.log("Server is running");
});
