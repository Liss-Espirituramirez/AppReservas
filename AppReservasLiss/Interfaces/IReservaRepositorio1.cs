using AppReservasLiss.Domain.Entidades;

namespace AppReservasLiss.Domain.Interfaces
{
    public interface IReservaRepositorio
    {
        Task<Reserva?> ObtenerPorIdAsync(Guid id);
        Task<Reserva?> ObtenerPorIdConDetallesAsync(Guid id);
        Task<IEnumerable<Reserva>> ObtenerPorGuestAsync(Guid guestId);
        Task<IEnumerable<Reserva>> ObtenerPorPropiedadAsync(Guid propiedadId);
        Task<bool> ExisteSolapamientoAsync(Guid propiedadId, DateTime fechaEntrada, DateTime fechaSalida, Guid? excluirReservaId = null);
        Task AgregarAsync(Reserva reserva);
        Task ActualizarAsync(Reserva reserva);
    }
}
