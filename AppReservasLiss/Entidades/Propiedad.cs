namespace AppReservasLiss.Domain.Entidades
{
    public class Propiedad
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Titulo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public string Ubicacion { get; set; } = string.Empty;
        public decimal PrecioPorNoche { get; set; }
        public int Capacidad { get; set; }
        public bool Activa { get; set; } = true;
        public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;

        public Guid HostId { get; set; }
        public Usuario Host { get; set; } = null!;

        public ICollection<Reserva> Reservas { get; set; } = new List<Reserva>();
        public ICollection<FechaBloqueada> FechasBloqueadas { get; set; } = new List<FechaBloqueada>();
        public ICollection<Resena> Resenas { get; set; } = new List<Resena>();
    }
}
