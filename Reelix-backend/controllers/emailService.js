const nodemailer = require("nodemailer");
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "farhadlirashad@gmail.com",
    pass: "gskx edlo oxzh szkl" 
  }
});

/**
 * 
 * @param {string} recipientEmail 
 * @param {string} movieTitle
 * @param {string} seatRow 
 * @param {number} seatNumber
 * @param {string} publish
 */
const sendReservationEmail = async (recipientEmail, movieTitle, seatRow, seatNumber, publish) => {
const mailOptions = {
  from: "sizin_email_adresiniz@gmail.com",
  to: recipientEmail,
  subject: "Bilet Rezervasiyası Uğurla Tamamlandı",
  html: `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Inter', sans-serif; background-color: #f4f4f4; padding: 20px; color: #333; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        h2 { color: #1f2937; }
        p { line-height: 1.6; }
        .ticket-info { margin-top: 20px; padding: 15px; background-color: #e2e8f0; border-radius: 6px; }
        .ticket-info p { margin: 5px 0; font-size: 1.1em; }
        strong { color: #000; }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Hörmətli Müştəri,</h2>
        <p>Reelix-i seçdiyiniz üçün təşəkkür edirik. Biletiniz uğurla rezervasiya edildi.</p>
        <div class="ticket-info">
          <p><strong>Film:</strong> ${movieTitle}</p>
          <p><strong>Yayın tarixi:</strong> ${publish}</p>
          <p><strong> Yer:</strong> Sıra ${seatRow}, Oturacaq ${seatNumber}</p>
        </div>
        <p>Filminizə xoş seyr diləyirik!</p>
        <p>Hörmətlə,<br/>Reelix Komandası</p>
      </div>
    </body>
    </html>
  `
};


  try {
    await transporter.sendMail(mailOptions);
    console.log("Rezervasiya emaili uğurla göndərildi: ", recipientEmail);
  } catch (error) {
    console.error("Email göndəriləndə xəta:", error);
  }
};

module.exports = {
  sendReservationEmail,
};
