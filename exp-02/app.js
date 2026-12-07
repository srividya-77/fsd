
const express = require('express');
const app = express();

app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/login.html');
});

app.post('/login', (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (username === 'admin' && password === 'srividya77'){
        res.send('Login successful!');
    }
    else {
        res.send('Invalid username or password.');
    }
});

app.listen(3001, () => {
    console.log('Server is running on http://localhost:3001');
});