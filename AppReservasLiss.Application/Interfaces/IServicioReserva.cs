using AppReservasLiss.Application.DTOs.ReservasNotificaciones;

namespace AppReservasLiss.Application.Interfaces
{
    public interface IServicioReserva
    {
        Task<ReservaDto> CrearAsync(CrearReservaDto dto, Guid guestId);
        Task<ReservaDto> CancelarAsync(Guid reservaId, Guid usuarioId);
        Task<ReservaDto> CompletarAsync(Guid reservaId, Guid usuarioId);
        Task<ReservaDto> ObtenerPorIdAsync(Guid reservaId, Guid usuarioId);
        Task<IEnumerable<ReservaDto>> ObtenerMisReservasAsync(Guid guestId);
        Task<IEnumerable<ReservaDto>> ObtenerReservasDeMisPropiedadesAsync(Guid hostId);
    }
}
