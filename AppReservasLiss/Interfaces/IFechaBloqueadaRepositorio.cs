using AppReservasLiss.Domain.Entidades;

namespace AppReservasLiss.Domain.Interfaces
{
    public interface IFechaBloqueadaRepositorio
    {
        Task<IEnumerable<FechaBloqueada>> ObtenerPorPropiedadAsync(Guid propiedadId);
        Task<bool> ExisteFechaBloqueadaEnRangoAsync(Guid propiedadId, DateTime fechaEntrada, DateTime fechaSalida);
        Task AgregarRangoAsync(IEnumerable<FechaBloqueada> fechas);
        Task EliminarPorPropiedadYRangoAsync(Guid propiedadId, DateTime fechaInicio, DateTime fechaFin);
    }
}
