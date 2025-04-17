const nodemailer = require('nodemailer');

var transporter;

exports.init=function()
{
    transporter = nodemailer.createTransport(
    {
        service: 'gmail',  // You can change this to another service (e.g., Outlook, Yahoo, or your custom SMTP server)
        auth: 
        {
            user: process.env.EMAIL_USERNAME,   
            pass: process.env.EMAIL_PASSWORD    
        }
    });
}

exports.sendEmail= async function(to,subject,text)
{
    let mailOptions = 
    {
        from: process.env.EMAIL_USERNAME,
        to: to, 
        subject:subject, 
        text: text 
    };
    try 
    {
        const info = await transporter.sendMail(mailOptions);
        console.log('emailService: sendEmail: Message sent: ' + info.response);
        return { success: true, info };
    } 
    catch (error) 
    {
        console.error('emailService: sendEmail: Error occurred: ' + error.message);
        return { success: false, error };
    }
}