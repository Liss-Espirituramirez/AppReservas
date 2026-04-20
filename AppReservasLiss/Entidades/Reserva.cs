using AppReservasLiss.Domain.Enums;

namespace AppReservasLiss.Domain.Entidades
{
    public class Reserva
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public DateTime FechaEntrada { get; set; }
        public DateTime FechaSalida { get; set; }
        public decimal PrecioTotal { get; set; }
        public EstadoReserva Estado { get; set; } = EstadoReserva.Confirmada;
        public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;

        public Guid PropiedadId { get; set; }
        public Propiedad Propiedad { get; set; } = null!;

        public Guid GuestId { get; set; }
        public Usuario Guest { get; set; } = null!;

        public Resena? Resena { get; set; }
    }
}
