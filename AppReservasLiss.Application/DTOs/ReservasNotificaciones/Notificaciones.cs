namespace AppReservasLiss.Application.DTOs.ReservasNotificaciones
{
    public record NotificacionDto(
    Guid Id,
    string Mensaje,
    string Tipo,
    bool Leida,
    DateTime FechaCreacion
);

}
