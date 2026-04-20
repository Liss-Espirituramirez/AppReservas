namespace AppReservasLiss.Domain.Entidades
{

    public class FechaBloqueada
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public DateTime Fecha { get; set; }
        public string? Motivo { get; set; }

        public Guid PropiedadId { get; set; }
        public Propiedad Propiedad { get; set; } = null!;
    }
}
