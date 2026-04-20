using AppReservasLiss.Domain.Interfaces;
using Microsoft.Extensions.Logging;

namespace AppReservasLiss.Infrastructure.Servicios.Email
{
    public class EmailSimulado : IServicioEmail
    {
        private readonly ILogger<EmailSimulado> _logger;

        public EmailSimulado(ILogger<EmailSimulado> logger)
        {
            _logger = logger;
        }

        public Task EnviarAsync(string destinatario, string asunto, string cuerpoHtml)
        {
            _logger.LogInformation(
                "[EMAIL SIMULADO] Para: {Destinatario} | Asunto: {Asunto} | Cuerpo: {Cuerpo}",
                destinatario, asunto, cuerpoHtml);
            return Task.CompletedTask;
        }
    }
}
