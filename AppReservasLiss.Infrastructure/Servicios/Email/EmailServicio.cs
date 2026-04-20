using AppReservasLiss.Domain.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net;
using System.Net.Mail;

namespace AppReservasLiss.Infrastructure.Servicios.Email
{
    public class EmailServicio : IServicioEmail
    {
        private readonly IConfiguration _config;
        private readonly ILogger<EmailServicio> _logger;

        public EmailServicio(IConfiguration config, ILogger<EmailServicio> logger)
        {
            _config = config;
            _logger = logger;
        }

        public async Task EnviarAsync(string destinatario, string asunto, string cuerpoHtml)
        {
            try
            {
                var smtpHost = _config["Email:SmtpHost"] ?? "smtp.gmail.com";
                var smtpPort = int.Parse(_config["Email:SmtpPort"] ?? "587");
                var usuario = _config["Email:Usuario"] ?? "";
                var password = _config["Email:Password"] ?? "";
                var remitente = _config["Email:Remitente"] ?? "noreply@stayhub.com";

                using var client = new SmtpClient(smtpHost, smtpPort)
                {
                    EnableSsl = true,
                    Credentials = new NetworkCredential(usuario, password)
                };

                var mensaje = new MailMessage
                {
                    From = new MailAddress(remitente, "StayHub"),
                    Subject = asunto,
                    Body = cuerpoHtml,
                    IsBodyHtml = true
                };
                mensaje.To.Add(destinatario);

                await client.SendMailAsync(mensaje);
                _logger.LogInformation("Email enviado a {Destinatario}: {Asunto}", destinatario, asunto);
            }
            catch (Exception ex)
            {
                _logger.LogWarning("Fallo al enviar email a {Destinatario}: {Error}", destinatario, ex.Message);
                throw;
            }
        }
    }
}
