# 📸 GUÍA VISUAL - COMPARATILLAS

## 🎨 Cómo se ve la aplicación

### 1. Pantalla de Inicio

```
═══════════════════════════════════════════════════════════════
                                              
                        🥾 Comparatillas
                                              
          Encuentra donde comprar zapatillas al mejor precio
                                              
         ┌─────────────────────────────────────────────┐
         │ Busca un modelo (ej: Nike Air Max 90...     │
         │ ┌──────────────────────────────────────┐   │
         │ │ [                              ]      │   │
         │ │              [Buscar]             │   │
         └─────────────────────────────────────────────┘
                                              
                                              
                    👟 Comienza tu búsqueda                      
                                              
         Busca cualquier modelo de zapatilla para ver         
           dónde puedes comprarla al mejor precio            
                                              
═══════════════════════════════════════════════════════════════
```

---

### 2. Pantalla de Carga

```
═══════════════════════════════════════════════════════════════
                                              
                        🥾 Comparatillas
                                              
          Encuentra donde comprar zapatillas al mejor precio
                                              
         ┌─────────────────────────────────────────────┐
         │ Busca un modelo (ej: Nike Air Max 90...     │
         │ ┌──────────────────────────────────────┐   │
         │ │ Nike                                  │   │
         │ │              [Buscar]             │   │
         └─────────────────────────────────────────────┘
                                              
                    ⏳ Buscando zapatillas...                    
                    🔄 (animación giratoria)
                                              
═══════════════════════════════════════════════════════════════
```

---

### 3. Resultados de Búsqueda

```
═══════════════════════════════════════════════════════════════
                        Resultados para: Nike
                        3 producto(s) encontrado(s)

┌─────────────────────────────────────────────────────────────┐
│                 Nike Air Max 90                             │
│ 👟 Nike  |  📦 Air Max 90  |  🏪 3 tienda(s)               │
├─────────────────────────────────────────────────────────────┤
│ Tienda    │ Precio   │ Tallas disponibles  │ Info  │ Acción │
├─────────────────────────────────────────────────────────────┤
│ Nike      │ $129.99  │ 6,7,8,9,10,11,12,13 │ ✅ Actualizado  │
│           │          │ (Verificado hoy)    │           │ Ver oferta
│           │          │                     │           │ ↓
├─────────────────────────────────────────────────────────────┤
│ Adidas    │ $139.99  │ 6,7,8,9,10,11,12,13 │ ✅ Actualizado  │
│           │          │ (Verificado hoy)    │           │ Ver oferta
│           │          │                     │           │ ↓
├─────────────────────────────────────────────────────────────┤
│ Puma      │ $149.99  │ 6,7,8,9,10,11,12,13 │ ✅ Actualizado  │
│           │          │ (Verificado hoy)    │           │ Ver oferta
│           │          │                     │           │ ↓
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                 Nike Air Force 1                            │
│ 👟 Nike  |  📦 Air Force 1  |  🏪 3 tienda(s)              │
├─────────────────────────────────────────────────────────────┤
│ Tienda    │ Precio   │ Tallas disponibles  │ Info  │ Acción │
├─────────────────────────────────────────────────────────────┤
│ Nike      │ $ 99.99  │ 6,7,8,9,10,11,12    │ ✅ Actualizado  │
│ Adidas    │ $109.99  │ 6,7,8,9,10,11,12    │ ✅ Actualizado  │
│ Puma      │ $119.99  │ 6,7,8,9,10,11,12    │ ✅ Actualizado  │
└─────────────────────────────────────────────────────────────┘

[... más productos ...]

═══════════════════════════════════════════════════════════════
```

---

### 4. Empty State (Sin resultados)

```
═══════════════════════════════════════════════════════════════
                                              
                        Resultados para: ProductoInexistente
                                              
                            🔍
                                              
                    No encontramos resultados
                                              
          No hay productos que coincidan con "ProductoInexistente"
                Intenta con otro término de búsqueda.
                                              
═══════════════════════════════════════════════════════════════
```

---

### 5. Error

```
═══════════════════════════════════════════════════════════════
                                              
          ⚠️ Error al buscar productos. Intenta de nuevo.
                                              
═══════════════════════════════════════════════════════════════
```

---

## 🎨 Elemento Visual: Estados de Frescura

```
Actualizado            Desactualizado         Muy Desactualizado
(0-7 días)             (8-30 días)            (30+ días)

┌──────────┐          ┌──────────┐           ┌──────────┐
│✅ Actual  │          │⚠️ Puede   │           │❌ Muy    │
│izado     │          │ estar     │           │ desactu- │
│          │          │ desactu-  │           │ alizado  │
└──────────┘          │ alizado   │           └──────────┘
🟢 Verde              └──────────┘
                      🟡 Amarillo              🔴 Rojo
```

---

## 📱 Versión Mobile

```
┌─────────────────────────┐
│                         │
│      🥾 Comparatillas   │
│                         │
│  Encuentra zapatillas   │
│      al mejor precio    │
│                         │
│ ┌────────────────────┐  │
│ │ [search input]     │  │
│ │    [Buscar]        │  │
│ └────────────────────┘  │
│                         │
├─────────────────────────┤
│                         │
│   Nike Air Max 90       │
│   👟 Nike | 📦 Air Max  │
│                         │
│ ┌────────────────────┐  │
│ │ Tienda │ Precio    │  │
│ ├────────────────────┤  │
│ │ Nike   │ $129.99   │  │
│ │ Adidas │ $139.99   │  │
│ │ Puma   │ $149.99   │  │
│ └────────────────────┘  │
│        [→ scroll]       │
│                         │
│ ✅ Actualizado          │
│      Ver oferta         │
│                         │
└─────────────────────────┘
```

---

## 🎨 Colores Utilizados

```
┌──────────────────────────────────────────────────────┐
│ Primary (Azul)          #0066CC                      │
│ ■■■■■■■■■■■■■■■■■■                                 │
│ Usado: Botones, links, highlights                   │
│                                                      │
│ Success (Verde)         #28A745                      │
│ ■■■■■■■■■■■■■■■■■■                                 │
│ Usado: Badge "Actualizado"                          │
│                                                      │
│ Warning (Amarillo)      #FFC107                      │
│ ■■■■■■■■■■■■■■■■■■                                 │
│ Usado: Badge "Desactualizado"                       │
│                                                      │
│ Danger (Rojo)           #DC3545                      │
│ ■■■■■■■■■■■■■■■■■■                                 │
│ Usado: Badge "Muy desactualizado", errores          │
│                                                      │
│ Background              #F8F9FA                      │
│ ■■■■■■■■■■■■■■■■■■                                 │
│ Usado: Fondo página                                 │
│                                                      │
│ Text (Oscuro)           #333333                      │
│ ■■■■■■■■■■■■■■■■■■                                 │
│ Usado: Texto general                                │
│                                                      │
│ Muted (Gris)            #666666                      │
│ ■■■■■■■■■■■■■■■■■■                                 │
│ Usado: Texto secundario                             │
└──────────────────────────────────────────────────────┘
```

---

## 📊 Tabla Comparativa (Desktop)

```
┌─────────────┬───────────┬────────────────────┬─────────────┬──────────┐
│   Tienda    │  Precio   │ Tallas disponibles │ Información │  Acción  │
├─────────────┼───────────┼────────────────────┼─────────────┼──────────┤
│ Nike        │ $129.99   │ 6,7,8,9,...        │ ✅ Actual   │ Ver oferta
│ (azul)      │ (verde)   │ (gris)             │ (verde)     │ (link)   │
│             │           │                    │             │          │
├─────────────┼───────────┼────────────────────┼─────────────┼──────────┤
│ Adidas      │ $139.99   │ 6,7,8,9,...        │ ✅ Actual   │ Ver oferta
│             │           │                    │             │          │
├─────────────┼───────────┼────────────────────┼─────────────┼──────────┤
│ Puma        │ $149.99   │ 6,7,8,9,...        │ ✅ Actual   │ Ver oferta
└─────────────┴───────────┴────────────────────┴─────────────┴──────────┘

Ordenamiento: Por precio (menor a mayor)
Interactividad: Botones "Ver oferta" son links clickeables
```

---

## 🔄 Flujo de Usuario

```
┌─────────────────────┐
│ Entra a aplicación  │
│    (home)           │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Ve instrucción      │
│ "Busca un modelo"   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Escribe "Nike"      │
│ en buscador         │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Click "Buscar"      │
│ o Enter             │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ ⏳ Loading...        │
│ (spinner)           │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ ✅ Resultados       │
│ 3 productos Nike    │
│ Tabla comparativa   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Compara precios     │
│ Lee información     │
│ Elige tienda        │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Click "Ver oferta"  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ 🔗 Nueva pestaña    │
│ Abre tienda externa │
│ (Nike, Adidas, etc)│
└─────────────────────┘
```

---

## 🎯 Elementos Interactivos

### Buscador
```
Input:     ┌─────────────────────────────────────┐
           │ [Cursor aquí]                       │
           └─────────────────────────────────────┘
           (border azul al focus)

Botón:     ┌──────────────┐
           │   Buscar     │
           └──────────────┘
           (azul, blanco en hover)
```

### Tabla
```
Headers:   Tienda | Precio | Tallas | Info | Acción
Filas:     Scrolleable si hay muchos productos
Click:     En "Ver oferta" abre tienda
Orden:     Automático por precio (ascendente)
```

### Badges
```
Actualizado        Desactualizado       Muy Desactualizado
┌──────────────┐  ┌──────────────┐    ┌──────────────┐
│ ✅ Actualiz. │  │ ⚠️ Desactual.│    │ ❌ Muy desat.│
└──────────────┘  └──────────────┘    └──────────────┘
 (verde)            (amarillo)           (rojo)
```

---

## 📐 Dimensiones y Espaciado

```
Desktop (>1024px):
  - Container: max 1200px
  - Padding: 1-2rem
  - Gap: 1-1.5rem

Tablet (768-1024px):
  - Container: 90vw
  - Padding: 1rem
  - Gap: 1rem

Mobile (<768px):
  - Container: 100vw
  - Padding: 0.5rem
  - Gap: 0.5rem
  - Tabla: scrolleable
```

---

## 🔤 Tipografía

```
Títulos:       Segoe UI, roboto  | Peso 700 | Size 1.75-2.5rem
Subtítulos:    Segoe UI, roboto  | Peso 600 | Size 1.25rem
Body:          Segoe UI, roboto  | Peso 400 | Size 1rem
Small:         Segoe UI, roboto  | Peso 400 | Size 0.875rem

Line height: 1.6 (legible)
Contraste: ≥4.5:1 (accesible)
```

---

## ✨ Animaciones

```
Spinner:  Rotación 1s linear infinite
          (cuando carga)

Hover:    Cambio color suave (0.2s)
          (botones y links)

Focus:    Box shadow azul (0.2s)
          (inputs)

Transición: 0.2s ease-out
           (todas las interacciones)
```

---

## 📱 Responsividad

```
Desktop (1440px):
  Tabla: 5 columnas visibles
  Búsqueda: Input + botón en fila
  Layout: 2 columnas si aplica

Tablet (800px):
  Tabla: Scrolleable horizontal
  Búsqueda: Input + botón en fila
  Layout: 1 columna

Mobile (375px):
  Tabla: Muy scrolleable
  Búsqueda: Input + botón en columna
  Layout: 1 columna completa
  Botones: 48px height (tap target)
```

---

## 🎬 Transiciones

```
Entrada:     Fade in (0.3s)
             Slide up (0.4s)

Búsqueda:    Spinner rotate
             Fade out → Fade in resultados

Hover:       Color change (0.2s)
             Shadow increase (0.2s)

Focus:       Box shadow pulse (0.2s)
```

---

## 💡 Ejemplos Visuales de Datos

### Producto Sin Datos
```
Apple SuperShoe 2000
Marca desconocida | Modelo desconocido

Sin precios disponibles actualmente
```

### Precio Muy Desactualizado
```
Nike Air Max 90
Adidas: $139.99
⚠️ Última verificación: 21 de diciembre de 2025
("Puede estar desactualizado")
```

### Talla No Especificada
```
New Product X
Puma: $89.99
Tallas: No especificadas
(no se asume disponibilidad)
```

---

## 🏆 UX Principles

✅ **Claridad**: Información visible sin confusión
✅ **Honestidad**: No promete lo que no tiene
✅ **Rapidez**: Respuestas inmediatas
✅ **Accesibilidad**: Legible para todos
✅ **Directo**: 3 clicks para comprar
✅ **Móvil**: Diseño mobile-first
✅ **Transparencia**: Fechas y origen visibles

---

**Visualización completada**: 13 de enero de 2026
