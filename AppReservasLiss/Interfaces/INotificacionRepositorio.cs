using AppReservasLiss.Domain.Entidades;

namespace AppReservasLiss.Domain.Interfaces
{
    public interface INotificacionRepositorio
    {
        Task<IEnumerable<Notificacion>> ObtenerPorUsuarioAsync(Guid usuarioId, bool? soloNoLeidas = null);
        Task<Notificacion?> ObtenerPorIdAsync(Guid id);
        Task AgregarAsync(Notificacion notificacion);
        Task AgregarRangoAsync(IEnumerable<Notificacion> notificaciones);
        Task ActualizarAsync(Notificacion notificacion);
    }
}
