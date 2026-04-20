namespace AppReservasLiss.Domain.Entidades
{
    public class Usuario
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string NombreCompleto { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string HashContrasena { get; set; } = string.Empty;
        public bool Confirmado { get; set; } = false;
        public string? TokenConfirmacion { get; set; }
        public DateTime? TokenExpiracion { get; set; }
        public bool EsHost { get; set; } = false;
        public bool EsGuest { get; set; } = true;
        public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;


        public ICollection<Propiedad> Propiedades { get; set; } = new List<Propiedad>();
        public ICollection<Reserva> ReservasComoGuest { get; set; } = new List<Reserva>();
        public ICollection<Notificacion> Notificaciones { get; set; } = new List<Notificacion>();
        public ICollection<Resena> Resenas { get; set; } = new List<Resena>();
    }
}
