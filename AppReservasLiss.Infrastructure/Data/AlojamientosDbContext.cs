using AppReservasLiss.Domain.Entidades;
using Microsoft.EntityFrameworkCore;


namespace AppReservasLiss.Infrastructure.Data
{
    public class AlojamientosDbContext : DbContext
    {
        public AlojamientosDbContext(DbContextOptions<AlojamientosDbContext> options) : base(options) { }

        public DbSet<Usuario> Usuarios => Set<Usuario>();
        public DbSet<Propiedad> Propiedades => Set<Propiedad>();
        public DbSet<Reserva> Reservas => Set<Reserva>();
        public DbSet<FechaBloqueada> FechasBloqueadas => Set<FechaBloqueada>();
        public DbSet<Resena> Resenas => Set<Resena>();
        public DbSet<Notificacion> Notificaciones => Set<Notificacion>();

        protected override void OnModelCreating(ModelBuilder mb)
        {
            base.OnModelCreating(mb);

            // Usuario
            mb.Entity<Usuario>(e =>
            {
                e.HasKey(u => u.Id);
                e.HasIndex(u => u.Email).IsUnique();
                e.Property(u => u.Email).IsRequired().HasMaxLength(200);
                e.Property(u => u.NombreCompleto).IsRequired().HasMaxLength(100);
                e.Property(u => u.HashContrasena).IsRequired();
                e.Property(u => u.TokenConfirmacion).HasMaxLength(200);
            });

            // Propiedad
            mb.Entity<Propiedad>(e =>
            {
                e.HasKey(p => p.Id);
                e.Property(p => p.Titulo).IsRequired().HasMaxLength(150);
                e.Property(p => p.Descripcion).IsRequired().HasMaxLength(2000);
                e.Property(p => p.Ubicacion).IsRequired().HasMaxLength(300);
                e.Property(p => p.PrecioPorNoche).HasColumnType("decimal(18,2)");
                e.HasOne(p => p.Host)
                    .WithMany(u => u.Propiedades)
                    .HasForeignKey(p => p.HostId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Reserva
            mb.Entity<Reserva>(e =>
            {
                e.HasKey(r => r.Id);
                e.Property(r => r.PrecioTotal).HasColumnType("decimal(18,2)");
                e.Property(r => r.Estado).HasConversion<int>();
                e.HasOne(r => r.Propiedad)
                    .WithMany(p => p.Reservas)
                    .HasForeignKey(r => r.PropiedadId)
                    .OnDelete(DeleteBehavior.Restrict);
                e.HasOne(r => r.Guest)
                    .WithMany(u => u.ReservasComoGuest)
                    .HasForeignKey(r => r.GuestId)
                    .OnDelete(DeleteBehavior.Restrict);


                // Índice para consultas de solapamiento rápidas
                e.HasIndex(r => new { r.PropiedadId, r.Estado, r.FechaEntrada, r.FechaSalida });
            });

            // FechaBloqueada
            mb.Entity<FechaBloqueada>(e =>
            {
                e.HasKey(f => f.Id);
                e.Property(f => f.Fecha).HasColumnType("date");
                e.HasIndex(f => new { f.PropiedadId, f.Fecha }).IsUnique();
                e.HasOne(f => f.Propiedad)
                    .WithMany(p => p.FechasBloqueadas)
                    .HasForeignKey(f => f.PropiedadId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Resena
            mb.Entity<Resena>(e =>
            {
                e.HasKey(r => r.Id);
                e.HasIndex(r => r.ReservaId).IsUnique(); // Una reseña por reserva
                e.Property(r => r.Comentario).IsRequired().HasMaxLength(1000);
                e.HasOne(r => r.Reserva)
                    .WithOne(rv => rv.Resena)
                    .HasForeignKey<Resena>(r => r.ReservaId)
                    .OnDelete(DeleteBehavior.Restrict);
                e.HasOne(r => r.Propiedad)
                    .WithMany(p => p.Resenas)
                    .HasForeignKey(r => r.PropiedadId)
                    .OnDelete(DeleteBehavior.Restrict);
                e.HasOne(r => r.Autor)
                    .WithMany(u => u.Resenas)
                    .HasForeignKey(r => r.AutorId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Notificacion
            mb.Entity<Notificacion>(e =>
            {
                e.HasKey(n => n.Id);
                e.Property(n => n.Mensaje).IsRequired().HasMaxLength(500);
                e.Property(n => n.Tipo).HasConversion<int>();
                e.HasIndex(n => new { n.UsuarioId, n.Leida });
                e.HasOne(n => n.Usuario)
                    .WithMany(u => u.Notificaciones)
                    .HasForeignKey(n => n.UsuarioId)
                    .OnDelete(DeleteBehavior.Cascade);
            });
        }
    }

}
