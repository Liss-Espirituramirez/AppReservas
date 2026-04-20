using AppReservasLiss.Application.DTOs.Propiedades;
using AppReservasLiss.Application.Excepciones;
using AppReservasLiss.Application.Interfaces;
using AppReservasLiss.Domain.Entidades;
using AppReservasLiss.Domain.Interfaces;

namespace AppReservasLiss.Application.Servicios
{
    public class ServicioPropiedad : IServicioPropiedad
    {
        private readonly IUnidadDeTrabajo _uow;

        public ServicioPropiedad(IUnidadDeTrabajo uow)
        {
            _uow = uow;
        }

        public async Task<PropiedadDetalleDto> CrearAsync(CrearPropiedadDto dto, Guid hostId)
        {
            var host = await _uow.Usuarios.ObtenerPorIdAsync(hostId)
                ?? throw new ExcepcionNoEncontrado("Usuario");

            if (!host.EsHost)
                throw new ExcepcionNoAutorizado("Solo los hosts pueden crear propiedades.");

            var propiedad = new Propiedad
            {
                Titulo = dto.Titulo,
                Descripcion = dto.Descripcion,
                Ubicacion = dto.Ubicacion,
                PrecioPorNoche = dto.PrecioPorNoche,
                Capacidad = dto.Capacidad,
                HostId = hostId
            };

            await _uow.Propiedades.AgregarAsync(propiedad);
            await _uow.GuardarCambiosAsync();

            return await ObtenerPorIdAsync(propiedad.Id);
        }

        public async Task<PropiedadDetalleDto> ActualizarAsync(Guid id, ActualizarPropiedadDto dto, Guid hostId)
        {
            var propiedad = await _uow.Propiedades.ObtenerPorIdAsync(id)
                ?? throw new ExcepcionNoEncontrado("Propiedad");

            if (propiedad.HostId != hostId)
                throw new ExcepcionNoAutorizado("Solo puedes modificar tus propias propiedades.");

            if (dto.Titulo != null) propiedad.Titulo = dto.Titulo;
            if (dto.Descripcion != null) propiedad.Descripcion = dto.Descripcion;
            if (dto.Ubicacion != null) propiedad.Ubicacion = dto.Ubicacion;
            if (dto.PrecioPorNoche.HasValue) propiedad.PrecioPorNoche = dto.PrecioPorNoche.Value;
            if (dto.Capacidad.HasValue) propiedad.Capacidad = dto.Capacidad.Value;

            await _uow.Propiedades.ActualizarAsync(propiedad);
            await _uow.GuardarCambiosAsync();

            return await ObtenerPorIdAsync(id);
        }

        public async Task EliminarAsync(Guid id, Guid hostId)
        {
            var propiedad = await _uow.Propiedades.ObtenerPorIdAsync(id)
                ?? throw new ExcepcionNoEncontrado("Propiedad");

            if (propiedad.HostId != hostId)
                throw new ExcepcionNoAutorizado("Solo puedes eliminar tus propias propiedades.");

            await _uow.Propiedades.EliminarAsync(propiedad);
            await _uow.GuardarCambiosAsync();
        }

        public async Task<PropiedadDetalleDto> ObtenerPorIdAsync(Guid id)
        {
            var p = await _uow.Propiedades.ObtenerPorIdConDetallesAsync(id)
                ?? throw new ExcepcionNoEncontrado("Propiedad");

            var promedio = await _uow.Resenas.ObtenerPromedioCalificacionAsync(id);
            var fechasBloqueadas = await _uow.FechasBloqueadas.ObtenerPorPropiedadAsync(id);
            var resenas = (await _uow.Resenas.ObtenerPorPropiedadAsync(id)).Take(5);

            return MapearDetalle(p, promedio, fechasBloqueadas.Select(f => f.Fecha), resenas);
        }

        public async Task<IEnumerable<PropiedadResumenDto>> ObtenerMisPropiedadesAsync(Guid hostId)
        {
            var propiedades = await _uow.Propiedades.ObtenerPorHostAsync(hostId);
            var resultado = new List<PropiedadResumenDto>();
            foreach (var p in propiedades)
            {
                var promedio = await _uow.Resenas.ObtenerPromedioCalificacionAsync(p.Id);
                var totalResenas = (await _uow.Resenas.ObtenerPorPropiedadAsync(p.Id)).Count();
                resultado.Add(new PropiedadResumenDto(p.Id, p.Titulo, p.Descripcion, p.Ubicacion,
                    p.PrecioPorNoche, p.Capacidad, p.Host?.NombreCompleto ?? "", promedio, totalResenas));
            }
            return resultado;
        }

        public async Task<IEnumerable<PropiedadResumenDto>> BuscarDisponiblesAsync(BusquedaPropiedadDto filtros)
        {
            if (filtros.FechaEntrada >= filtros.FechaSalida)
                throw new ExcepcionNegocio("La fecha de entrada debe ser anterior a la fecha de salida.");

            if (filtros.FechaEntrada < DateTime.Today)
                throw new ExcepcionNegocio("La fecha de entrada no puede ser en el pasado.");

            var propiedades = await _uow.Propiedades.BuscarDisponiblesAsync(
                filtros.Ubicacion, filtros.FechaEntrada, filtros.FechaSalida,
                filtros.Capacidad, filtros.PrecioMin, filtros.PrecioMax);

            var resultado = new List<PropiedadResumenDto>();
            foreach (var p in propiedades)
            {
                var promedio = await _uow.Resenas.ObtenerPromedioCalificacionAsync(p.Id);
                var totalResenas = (await _uow.Resenas.ObtenerPorPropiedadAsync(p.Id)).Count();
                resultado.Add(new PropiedadResumenDto(p.Id, p.Titulo, p.Descripcion, p.Ubicacion,
                    p.PrecioPorNoche, p.Capacidad, p.Host?.NombreCompleto ?? "", promedio, totalResenas));
            }
            return resultado;
        }

        public async Task BloquearFechasAsync(Guid propiedadId, BloquearFechasDto dto, Guid hostId)
        {
            var propiedad = await _uow.Propiedades.ObtenerPorIdAsync(propiedadId)
                ?? throw new ExcepcionNoEncontrado("Propiedad");

            if (propiedad.HostId != hostId)
                throw new ExcepcionNoAutorizado();

            if (dto.FechaInicio >= dto.FechaFin)
                throw new ExcepcionNegocio("La fecha de inicio debe ser anterior a la fecha de fin.");

            var fechas = new List<FechaBloqueada>();
            for (var fecha = dto.FechaInicio.Date; fecha < dto.FechaFin.Date; fecha = fecha.AddDays(1))
            {
                fechas.Add(new FechaBloqueada
                {
                    Fecha = fecha,
                    Motivo = dto.Motivo,
                    PropiedadId = propiedadId
                });
            }

            await _uow.FechasBloqueadas.AgregarRangoAsync(fechas);
            await _uow.GuardarCambiosAsync();
        }

        public async Task DesbloquearFechasAsync(Guid propiedadId, BloquearFechasDto dto, Guid hostId)
        {
            var propiedad = await _uow.Propiedades.ObtenerPorIdAsync(propiedadId)
                ?? throw new ExcepcionNoEncontrado("Propiedad");

            if (propiedad.HostId != hostId)
                throw new ExcepcionNoAutorizado();

            await _uow.FechasBloqueadas.EliminarPorPropiedadYRangoAsync(propiedadId, dto.FechaInicio, dto.FechaFin);
            await _uow.GuardarCambiosAsync();
        }

        private static PropiedadDetalleDto MapearDetalle(Propiedad p, double promedio,
            IEnumerable<DateTime> fechas, IEnumerable<Resena> resenas)
        {
            return new PropiedadDetalleDto(
                p.Id, p.Titulo, p.Descripcion, p.Ubicacion,
                p.PrecioPorNoche, p.Capacidad, p.HostId,
                p.Host?.NombreCompleto ?? "",
                Math.Round(promedio, 1),
                resenas.Count(),
                fechas,
                resenas.Select(r => new ResenaDto(r.Id, r.Calificacion, r.Comentario,
                    r.Autor?.NombreCompleto ?? "", r.FechaCreacion))
            );
        }
    }

}
