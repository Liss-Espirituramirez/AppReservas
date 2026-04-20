namespace AppReservasLiss.Domain.Interfaces
{
    public interface IServicioEmail
    {
        Task EnviarAsync(string destinatario, string asunto, string cuerpoHtml);
    }
}
