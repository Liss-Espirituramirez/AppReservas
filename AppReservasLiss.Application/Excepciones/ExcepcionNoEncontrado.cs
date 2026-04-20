namespace AppReservasLiss.Application.Excepciones
{
    public class ExcepcionNoEncontrado : ExcepcionNegocio
    {
        public ExcepcionNoEncontrado(string recurso)
            : base($"{recurso} no encontrado.", 404) { }
    }


}
