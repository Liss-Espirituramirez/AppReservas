using AppReservasLiss.Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace AppReservasLiss.Application.DTOs.ReservasNotificaciones
{
    public record CrearReservaDto(
      [Required(ErrorMessage = "La propiedad es requerida")]
    Guid PropiedadId,

      [Required(ErrorMessage = "La fecha de entrada es requerida")]
    DateTime FechaEntrada,

      [Required(ErrorMessage = "La fecha de salida es requerida")]
    DateTime FechaSalida
  );

    public record ReservaDto(
        Guid Id,
        Guid PropiedadId,
        string TituloPropiedad,
        string UbicacionPropiedad,
        Guid GuestId,
        string NombreGuest,
        DateTime FechaEntrada,
        DateTime FechaSalida,
        decimal PrecioTotal,
        EstadoReserva Estado,
        string EstadoNombre,
        DateTime FechaCreacion,
        bool TieneResena
    );

}