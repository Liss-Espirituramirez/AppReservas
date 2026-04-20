using AppReservasLiss.Domain.Entidades;

namespace AppReservasLiss.Domain.Interfaces
{
    public interface IResenaRepositorio
    {
        Task<Resena?> ObtenerPorReservaAsync(Guid reservaId);
        Task<IEnumerable<Resena>> ObtenerPorPropiedadAsync(Guid propiedadId);
        Task<double> ObtenerPromedioCalificacionAsync(Guid propiedadId);
        Task AgregarAsync(Resena resena);
    }
}
