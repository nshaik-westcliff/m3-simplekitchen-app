const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const auth = require('http-auth');
const bcrypt = require('bcrypt');   // new: for hashing passwords
const { check, validationResult } = require('express-validator');

const router = express.Router();
const Registration = mongoose.model('Registration');
const basic = auth.basic({
  file: path.join(__dirname, '../users.htpasswd'),
});

// changed: home page is now Simple Kitchen
router.get('/', (req, res) => {
  res.render('index', { title: 'Simple Kitchen' });
});

// new: registration form page
router.get('/register', (req, res) => {
  res.render('register', { title: 'Register to subscribe' });
});

// changed: /registrations -> /registrants, renders registrants.pug
router.get('/registrants', basic.check((req, res) => {
  Registration.find()
    .then((registrations) => {
      res.render('registrants', { title: 'Listing registrants', registrations });
    })
    .catch(() => {
      res.send('Sorry! Something went wrong.');
    });
}));

// changed: posts to /register
router.post('/register',
    [
        check('name')
        .isLength({ min: 1 })
        .withMessage('Please enter a name'),
        check('email')
        .isLength({ min: 1 })
        .withMessage('Please enter an email'),
        // new: username and password checks
        check('username')
        .isLength({ min: 1 })
        .withMessage('Please enter a username'),
        check('password')
        .isLength({ min: 1 })
        .withMessage('Please enter a password'),
    ],
    async (req, res) => {                       // new: async so we can use await
        const errors = validationResult(req);
        if (errors.isEmpty()) {
          const registration = new Registration(req.body);
          // generate salt to hash password
          const salt = await bcrypt.genSalt(10);
          // set user password to hashed password
          registration.password = await bcrypt.hash(registration.password, salt);
          registration.save()
            .then(() => { res.render('thankyou', { title: 'Thank you' }); })
            .catch((err) => {
              console.log(err);
              res.send('Sorry! Something went wrong.');
            });
          } else {
            res.render('register', {
                title: 'Register to subscribe',
                errors: errors.array(),
                data: req.body,
             });
          }
    });

module.exports = router;