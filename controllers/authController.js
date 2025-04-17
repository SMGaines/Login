const login = (req, res) => 
{
    const { username, password } = req.body;

    if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) 
    {
        req.session.isAdmin = true;
        res.redirect('/admin');
    } 
    else 
    {
        res.status(401).send('Unauthorized');
    }
}

const logout = (req, res) => 
{
    req.session.destroy(() => 
    {
        res.redirect('/login');
    });
};

const getLoginPage = (req, res) => 
{
    res.render('loginPage', { });
}

module.exports = { login, logout, getLoginPage };