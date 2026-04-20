using System.ComponentModel.DataAnnotations;

namespace AppReservasLiss.Application.DTOs.Propiedades
{
    public record CrearPropiedadDto(
    [Required(ErrorMessage = "El título es requerido")]
    [StringLength(150, MinimumLength = 5)]
    string Titulo,

    [Required(ErrorMessage = "La descripción es requerida")]
    [StringLength(2000, MinimumLength = 10)]
    string Descripcion,

    [Required(ErrorMessage = "La ubicación es requerida")]
    string Ubicacion,

    [Range(1, 100000, ErrorMessage = "El precio debe ser mayor a 0")]
    decimal PrecioPorNoche,

    [Range(1, 100, ErrorMessage = "La capacidad debe estar entre 1 y 100")]
    int Capacidad
);

    public record ActualizarPropiedadDto(
        string? Titulo,
        string? Descripcion,
        string? Ubicacion,
        decimal? PrecioPorNoche,
        int? Capacidad
    );

    public record PropiedadResumenDto(
        Guid Id,
        string Titulo,
        string Descripcion,
        string Ubicacion,
        decimal PrecioPorNoche,
        int Capacidad,
        string NombreHost,
        double PromedioCalificacion,
        int TotalResenas
    );

    public record PropiedadDetalleDto(
        Guid Id,
        string Titulo,
        string Descripcion,
        string Ubicacion,
        decimal PrecioPorNoche,
        int Capacidad,
        Guid HostId,
        string NombreHost,
        double PromedioCalificacion,
        int TotalResenas,
        IEnumerable<DateTime> FechasBloqueadas,
        IEnumerable<ResenaDto> UltimasResenas
    );

    public record ResenaDto(
        Guid Id,
        int Calificacion,
        string Comentario,
        string NombreAutor,
        DateTime FechaCreacion
    );

    public record BusquedaPropiedadDto(
        string? Ubicacion,
        DateTime FechaEntrada,
        DateTime FechaSalida,
        int? Capacidad,
        decimal? PrecioMin,
        decimal? PrecioMax
    );

    public record BloquearFechasDto(
        [Required] DateTime FechaInicio,
        [Required] DateTime FechaFin,
        string? Motivo
    );

}
