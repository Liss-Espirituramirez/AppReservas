using AppReservasLiss.API.Middleware;
using AppReservasLiss.Application.Interfaces;
using AppReservasLiss.Application.Servicios;
using AppReservasLiss.Domain.Interfaces;
using AppReservasLiss.Infrastructure.Data;
using AppReservasLiss.Infrastructure.Repositorio;
using AppReservasLiss.Infrastructure.Servicios.Email;
using AppReservasLiss.Infrastructure.Servicios.Notificaciones;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// ── BASE DE DATOS ───────────────────────────────────────────────
builder.Services.AddDbContext<AlojamientosDbContext>(opt =>
    opt.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"),
        sql => sql.EnableRetryOnFailure(3)));

// ── REPOSITORIOS ────────────────────────────────────────────────
builder.Services.AddScoped<IUnidadDeTrabajo, UnidadDeTrabajo>();

// ── EMAIL ────────────────────────────────────────────────────────
builder.Services.AddScoped<IServicioEmail, EmailSimulado>();

// ── NOTIFICACIONES ───────────────────────────────────────────────
// SOLO UNA IMPLEMENTACIÓN (IMPORTANTE)
builder.Services.AddScoped<IServicioNotificacion, ServicioNotificacionDominio>();

// ── SERVICIOS APLICACIÓN ────────────────────────────────────────
builder.Services.AddScoped<IServicioAuth, ServicioAuth>();
builder.Services.AddScoped<IServicioPropiedad, ServicioPropiedad>();
builder.Services.AddScoped<IServicioReserva, ServicioReserva>();
builder.Services.AddScoped<IServicioResena, ServicioResena>();

// ── JWT ──────────────────────────────────────────────────────────
var jwtClave = builder.Configuration["Jwt:Clave"]
    ?? throw new InvalidOperationException("JWT Clave no configurada");

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opt =>
    {
        opt.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Emisor"],
            ValidAudience = builder.Configuration["Jwt:Audiencia"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtClave)),
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// ── CORS ─────────────────────────────────────────────────────────
builder.Services.AddCors(opt =>
{
    opt.AddPolicy("FrontendPolicy", policy =>
        policy.WithOrigins("http://localhost:3000", "http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
});

// ── CONTROLLERS + SWAGGER ────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "StayHub API",
        Version = "v1",
        Description = "Plataforma de Reservas de Alojamientos"
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "JWT Authorization. Ejemplo: Bearer {token}"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// ── MIDDLEWARE ──────────────────────────────────────────────────
app.UseMiddleware<ManejadorErroresGlobal>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "StayHub API v1"));
}

app.UseHttpsRedirection();
app.UseCors("FrontendPolicy");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// ── MIGRACIONES AUTOMÁTICAS ─────────────────────────────────────
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AlojamientosDbContext>();
    await db.Database.MigrateAsync();
}

app.Run();
