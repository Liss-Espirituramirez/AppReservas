using System.ComponentModel.DataAnnotations;

namespace AppReservasLiss.Application.DTOs.ReservasNotificaciones
{
    public record CrearResenaDto(
     [Required(ErrorMessage = "La reserva es requerida")]
    Guid ReservaId,

     [Range(1, 5, ErrorMessage = "La calificación debe estar entre 1 y 5")]
    int Calificacion,

     [Required(ErrorMessage = "El comentario es requerido")]
    [StringLength(1000, MinimumLength = 10)]
    string Comentario
 );

}
