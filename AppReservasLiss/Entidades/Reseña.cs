namespace AppReservasLiss.Domain.Entidades
{
    public class Resena
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public int Calificacion { get; set; } // 1-5
        public string Comentario { get; set; } = string.Empty;
        public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;

        public Guid ReservaId { get; set; }
        public Reserva Reserva { get; set; } = null!;

        public Guid PropiedadId { get; set; }
        public Propiedad Propiedad { get; set; } = null!;

        public Guid AutorId { get; set; }
        public Usuario Autor { get; set; } = null!;
    }
}
