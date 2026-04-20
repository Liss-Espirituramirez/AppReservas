using AppReservasLiss.Application.DTOs.ReservasNotificaciones;


namespace AppReservasLiss.Application.Interfaces
{
    public interface IServicioNotificacion
    {


        Task NotificarReservaCreadaAsync(Guid reservaId);
        Task NotificarReservaCanceladaAsync(Guid reservaId);
        Task NotificarReservaCompletadaAsync(Guid reservaId);
        Task<IEnumerable<NotificacionDto>> ObtenerMisNotificacionesAsync(Guid usuarioId, bool? soloNoLeidas = null);
        Task MarcarComoLeidaAsync(Guid notificacionId, Guid usuarioId);
        Task MarcarTodasComoLeidasAsync(Guid usuarioId);
    }
}
