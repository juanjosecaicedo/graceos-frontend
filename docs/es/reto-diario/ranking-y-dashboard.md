# Ranking y panel de inicio

Ambas vistas necesitan el permiso `view_daily_challenge_stats`.

## Ranking

Pestaña *Ranking* de `/daily-challenges`. Muestra los 50 primeros miembros de las iglesias del usuario.

- **Período**: semana, mes o histórico.
- **Columnas**: miembro, puntos, aciertos, precisión (porcentaje de aciertos; *Sin respuestas* si no respondió), racha actual y si aparece en el ranking de la app.
- En la app, el miembro ve el ranking de su iglesia o, con [Competir con toda la red](configuracion.md#toda-la-red) encendido, uno de toda la red con la iglesia de cada miembro. En el panel el ranking es siempre el de las iglesias del usuario.
- Los miembros pueden ocultarse del ranking desde la app. En el panel se siguen viendo, con la marca *Oculto*.
- Si *Mostrar ranking a los miembros* está apagado en la configuración, un aviso recuerda que el ranking solo se ve en el panel.

## Tarjeta del dashboard

En `/dashboard` aparece la tarjeta *Reto diario*, que sigue el filtro de iglesia del dashboard y lleva al módulo con *Ver módulo*.

- **Participaron hoy**, sobre los miembros activos.
- **Acierto de hoy** y el número de respuestas.
- **Rachas activas** y la más larga.
- **Días sin pregunta** en los próximos 7 días (o *Próximos 7 días cubiertos*).
- Gráfica de **participantes de los últimos 7 días**.
- Líderes en dos listas: **Más puntos** (con selector de período) y **Mejores rachas**.

Si hoy no hay ninguna pregunta publicada, la tarjeta muestra un aviso con el botón *Crear pregunta de hoy*: sin pregunta, los miembros no ven el reto ese día.
