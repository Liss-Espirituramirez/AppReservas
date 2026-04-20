using AppReservasLiss.Domain.Entidades;
using AppReservasLiss.Domain.Interfaces;
using AppReservasLiss.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AppReservasLiss.Infrastructure.Repositorio
{
    public class UsuarioRepositorio : IUsuarioRepositorio
    {
        private readonly AlojamientosDbContext _db;
        public UsuarioRepositorio(AlojamientosDbContext db) => _db = db;

        public Task<Usuario?> ObtenerPorIdAsync(Guid id) =>
            _db.Usuarios.FindAsync(id).AsTask();

        public Task<Usuario?> ObtenerPorEmailAsync(string email) =>
            _db.Usuarios.FirstOrDefaultAsync(u => u.Email == email.ToLower());

        public Task<Usuario?> ObtenerPorTokenConfirmacionAsync(string token) =>
            _db.Usuarios.FirstOrDefaultAsync(u => u.TokenConfirmacion == token);

        public Task<bool> ExisteEmailAsync(string email) =>
            _db.Usuarios.AnyAsync(u => u.Email == email.ToLower());

        public async Task AgregarAsync(Usuario usuario) =>
            await _db.Usuarios.AddAsync(usuario);

        public Task ActualizarAsync(Usuario usuario)
        {
            _db.Usuarios.Update(usuario);
            return Task.CompletedTask;
        }
    }

}
