# 📖 Guía del Recepcionista - Operaciones Diarias

## 🚀 Acceso al Sistema

1. **Abrir el navegador** y ve a: `http://localhost:3000/login`
2. **Iniciar sesión** con tu email de recepcionista
3. Serás **redirigido automáticamente** a: `http://localhost:3000/recepcion`

---

## 📊 Dashboard - Vista General

Al entrar verás:
- **Mesas Libres** (verde)
- **Mesas Ocupadas** (rojo)  
- **Mesas Reservadas** (amarillo)
- **Clientes en Espera** (azul)
- **Próximas Reservas** del día

---

## 🎯 Operaciones Principales

### 1️⃣ **GESTIÓN DE MESAS**

#### Ver Estado de Mesas
1. Click en pestaña **"🪑 Mesas"**
2. Verás todas las mesas con:
   - Nombre (M1, M2, M3...)
   - Capacidad (número de personas)
   - Estado (LIBRE, OCUPADA, RESERVADA)

#### Filtrar Mesas
- Usa el selector de **"Todas / Libres / Ocupadas / Reservadas"**

#### Asignar Mesa a Cliente
1. Click en una **mesa LIBRE**
2. Se mostrará un diálogo de confirmación
3. Puedes asignarla directamente

#### Liberar Mesa
1. Click en una **mesa OCUPADA**
2. Selecciona **"Liberar Mesa"**
3. La mesa vuelve a estado LIBRE

---

### 2️⃣ **GESTIÓN DE RESERVAS**

#### Ver Reservas
1. Click en pestaña **"📅 Reservas"**
2. Verás todas las reservas con:
   - Fecha y hora
   - Nombre del cliente
   - Mesa asignada
   - Duración
   - Estado

#### Filtrar Reservas
- **Por fecha**: Selecciona una fecha específica
- **Por estado**: PENDIENTE, CONFIRMADA, CANCELADA

#### Crear Nueva Reserva
1. Click en **"+ Nueva Reserva"**
2. Completa el formulario:
   - **Nombre del Cliente** *
   - **Email** (opcional, pero recomendado para confirmación)
   - **Teléfono** (opcional)
   - **Número de Personas** *
   - **Mesa** * (selecciona de la lista)
   - **Fecha y Hora** * (cuando llegará el cliente)
   - **Duración** (minutos, default: 120)
   - **Notas Especiales** (alergias, ocasión especial, etc.)
3. Click en **"Crear Reserva"**
4. Sistema enviará email de confirmación automático (si proporcionaste email)

#### Confirmar Reserva Pendiente
1. Busca la reserva con estado **"PENDIENTE"**
2. Click en botón **"Confirmar"**
3. La mesa se marca como RESERVADA si es para hoy

#### Cancelar Reserva
1. Busca la reserva
2. Click en botón **"Cancelar"**
3. La mesa se libera automáticamente

---

### 3️⃣ **LISTA DE ESPERA** (Reservas de Hoy)

Esta es la sección MÁS IMPORTANTE para tu trabajo diario.

#### Ver Lista de Espera
1. Click en pestaña **"⏱️ Lista de Espera"**
2. Verás las **reservas del día de hoy** ordenadas por hora

#### Estados Posibles:
- 🟡 **CONFIRMADA**: Tiene reserva pero aún no ha llegado
- 🔵 **EN_ESPERA**: Ya llegó, esperando que esté lista su mesa
- 🟢 **SENTADO**: Ya está en su mesa comiendo

---

### 📋 **FLUJO DE TRABAJO: Cliente CON Reserva**

#### Paso 1: Cliente llega al restaurante
1. Busca su reserva en la **Lista de Espera**
2. Click en botón **"✓ Llegó"**
3. Estado cambia de CONFIRMADA → **EN_ESPERA**
4. Se registra hora de llegada

#### Paso 2: Mesa lista para el cliente
1. Verifica que su mesa esté lista
2. Click en botón **"🪑 Sentar"**
3. Estado cambia de EN_ESPERA → **SENTADO**
4. Mesa cambia automáticamente a **OCUPADA**
5. Se registra hora en que se sentó

#### Paso 3: Cliente termina y se va
1. Ve a pestaña **"🪑 Mesas"**
2. Busca su mesa (estado OCUPADA)
3. Click en la mesa y selecciona **"Liberar"**
4. Mesa vuelve a estado LIBRE

---

### 🚶 **FLUJO DE TRABAJO: Cliente SIN Reserva (Walk-in)**

#### Cliente llega sin reserva previa:
1. Ve a **"⏱️ Lista de Espera"**
2. Click en **"+ Cliente Walk-in"**
3. Completa el formulario:
   - **Nombre del Cliente** *
   - **Teléfono** *
   - **Email** (opcional)
   - **Número de Personas** *
   - **Notas Especiales** (opcional)
4. Click en **"Agregar a Espera"**

**¿Qué hace el sistema?**
- ✅ Busca automáticamente una mesa LIBRE con capacidad adecuada
- ✅ Crea una reserva para "ahora"
- ✅ Cliente aparece en lista de espera con estado **EN_ESPERA**
- ✅ Cuando esté listo, click en **"🪑 Sentar"** igual que con reservas

---

## ⚡ Atajos Rápidos

### Escenario: Restaurante lleno, cliente llega con reserva
```
1. Lista de Espera → Buscar cliente → "✓ Llegó"
2. Esperar que termine alguien
3. Mesas → Liberar mesa del cliente que se fue
4. Lista de Espera → Cliente esperando → "🪑 Sentar"
```

### Escenario: Mesa disponible, cliente walk-in
```
1. Lista de Espera → "+ Cliente Walk-in"
2. Llenar datos → "Agregar"
3. Automáticamente en espera → "🪑 Sentar"
```

### Escenario: Cliente cancela su reserva
```
1. Reservas → Buscar reserva → "Cancelar"
2. Mesa se libera automáticamente
```

---

## 🎨 Código de Colores

### Mesas:
- 🟢 **Verde** = LIBRE (disponible)
- 🔴 **Rojo** = OCUPADA (cliente comiendo)
- 🟡 **Amarillo** = RESERVADA (reserva confirmada)

### Badges en Tablas:
- 🟡 **Amarillo** = PENDIENTE
- 🟢 **Verde** = CONFIRMADA
- 🔵 **Azul** = EN_ESPERA
- ✅ **Verde Claro** = SENTADO
- ❌ **Rojo** = CANCELADA

---

## 📱 Tips y Mejores Prácticas

### ✅ DO (Hacer):
- Marca **"✓ Llegó"** inmediatamente cuando el cliente llega
- Verifica el **Dashboard** regularmente para ver estadísticas
- Usa **Notas Especiales** para cumpleaños, aniversarios, alergias
- **Libera mesas** apenas el cliente se vaya para rotación rápida
- Filtra reservas por **fecha** para ver solo las relevantes

### ❌ DON'T (No hacer):
- No olvides marcar llegada de clientes con reserva
- No asignes mesas sin verificar capacidad
- No canceles reservas sin confirmar con el cliente
- No dejes mesas en estado OCUPADA cuando ya están vacías

---

## 🔍 Solución de Problemas

### "No hay mesas disponibles"
- Ve al Dashboard → Verifica mesas LIBRES
- Si todas están OCUPADAS, agrega cliente a lista de espera
- Libera mesas de clientes que ya terminaron

### "Cliente no aparece en lista de espera"
- Verifica que la reserva sea para HOY
- Solo se muestran reservas del día actual
- Reservas futuras están en pestaña "Reservas"

### "No puedo sentar a un cliente"
- Verifica que el cliente esté marcado como "llegado"
- Primero click en "✓ Llegó", luego "🪑 Sentar"

### "La mesa no se liberó"
- Ve a pestaña Mesas
- Click en la mesa OCUPADA
- Selecciona manualmente "Liberar Mesa"

---

## 📊 Reportes y Estadísticas

### Dashboard muestra:
- **Ocupación actual** (porcentaje)
- **Clientes en espera** (número)
- **Reservas del día** (total)
- **Próximas llegadas** (tabla con horarios)

### Información útil:
- Cuántas mesas están disponibles AHORA
- Cuántos clientes están esperando
- A qué hora llegan los siguientes clientes
- Nivel de ocupación del restaurante

---

## 🆘 Contacto y Soporte

Si tienes problemas técnicos:
1. Verifica que el servidor esté corriendo: `http://localhost:3000`
2. Abre la consola del navegador (F12) para ver errores
3. Refresca la página (F5)
4. Cierra sesión y vuelve a iniciar sesión

---

## 🎯 Checklist Diario del Recepcionista

### Al inicio del turno:
- [ ] Iniciar sesión en el sistema
- [ ] Revisar Dashboard para ver estado general
- [ ] Verificar reservas del día (pestaña Reservas)
- [ ] Confirmar reservas pendientes

### Durante el turno:
- [ ] Marcar llegada de clientes con reserva
- [ ] Agregar clientes walk-in cuando sea necesario
- [ ] Sentar clientes cuando las mesas estén listas
- [ ] Liberar mesas cuando los clientes se vayan
- [ ] Monitorear lista de espera constantemente

### Al final del turno:
- [ ] Verificar que no haya mesas en estado incorrecto
- [ ] Revisar reservas canceladas del día
- [ ] Preparar lista de reservas para mañana
- [ ] Cerrar sesión

---

## 🚀 ¡Listo para empezar!

Ya tienes todo lo necesario para gestionar el restaurante como recepcionista. El sistema está diseñado para ser intuitivo y eficiente.

**¿Dudas?** Practica con los datos de ejemplo creados por el seed. No te preocupes por equivocarte, siempre puedes volver a ejecutar:

```bash
npm run seed:all
```

Esto reinicia todos los datos a su estado inicial.

---

**¡Bienvenido al equipo! 🎉**
