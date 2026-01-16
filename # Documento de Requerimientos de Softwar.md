# Documento de Requerimientos de Software (SRS)

# Documento de Requerimientos de Software (SRS)

**Proyecto:** Comparatillas
**Norma de referencia:** ISO/IEC/IEEE 29148 – Systems and Software Engineering — Life Cycle Processes — Requirements Engineering
**Versión:** 1.0 (MVP)
**Estado:** Borrador validado contra Fuente de la Verdad

---

## 1. Introducción

### 1.1 Propósito del documento

Este documento define los requerimientos de software del proyecto **Comparatillas**, alineados con la norma **ISO/IEC/IEEE 29148**, con el objetivo de servir como referencia única y consistente para el diseño, desarrollo y evaluación del MVP.

El documento está basado exclusivamente en:

* *Comparatillas — Fuente de la Verdad*
* *Resumen de Investigación – Comparatillas*
* *Resumen Ejecutivo – Proyecto Comparatillas*

No se incluyen supuestos no validados ni funcionalidades fuera del alcance definido.

### 1.2 Alcance del sistema

Comparatillas es un **comparador de zapatillas**, no un sistema de e‑commerce ni un marketplace. Su función es permitir a usuarios con intención clara de compra comparar **precios, tallas y tiendas** a partir de datos reales y redirigirlos a tiendas externas confiables.

El sistema no gestiona transacciones, pagos ni cuentas de usuario.

### 1.3 Definiciones, acrónimos y abreviaturas

* **MVP**: Minimum Viable Product
* **CTA**: Call To Action (enlace externo a tienda)
* **Empty state**: Estado del sistema cuando no hay datos disponibles
* **Fuente**: Tienda externa desde donde proviene el dato

### 1.4 Referencias

* ISO/IEC/IEEE 29148:2018
* Documentación interna del proyecto Comparatillas

---

## 2. Descripción General

### 2.1 Perspectiva del producto

Comparatillas funciona como un **intermediario de decisión**. Se posiciona entre el usuario y las tiendas, centralizando información dispersa del mercado sin intervenir en la venta.

El sistema se compone de:

* Interfaz de búsqueda y comparación (Front)
* Fuente única de datos estructurados (dataset real)
* Flujo de redirección externa

### 2.2 Funciones del producto (alto nivel)

* Permitir búsqueda por texto libre de modelos de zapatillas
* Informar la **disponibilidad en tienda a través de tallas** únicamente **después de que la persona usuaria haya realizado una búsqueda** en el componente de search
* Mostrar comparación entre tiendas para un mismo modelo
* Informar precio, tallas disponibles, estado de actualización y fuente
* Redirigir al usuario a la tienda externa
* Comunicar estados claros del sistema (loading, empty, error)

### 2.3 Clases de usuarios

* **Usuario final**: Persona que ya sabe (o casi sabe) qué modelo quiere comprar y desea comparar rápidamente dónde hacerlo.

* **Administrador (interno)**: Persona encargada de asegurar que todos los ítems y flujos se cumplan para el correcto funcionamiento del sistema. **En ningún caso carga ni mantiene manualmente el dataset**. La obtención y actualización de datos se realiza de manera **automática mediante scraping**, trayendo información en función de lo que la persona usuaria está buscando.

### 2.4 Entorno operativo

* Navegador web moderno (desktop y mobile)
* Conexión a internet

No se garantiza funcionamiento offline.

### 2.5 Restricciones de diseño

* No login ni cuentas de usuario
* No carrito de compra
* No datos simulados ni falsos
* **Scraping automático incluido en el MVP**
* **Dataset limitado únicamente a zapatillas en tendencia**

---

## 3. Requerimientos del Sistema

### 3.1 Requerimientos funcionales

**RF‑01 – Búsqueda por texto libre**
El sistema debe permitir al usuario ingresar texto libre para buscar un modelo de zapatilla.

**RF‑02 – Visualización de resultados de comparación**
El sistema debe mostrar una lista comparativa de tiendas para un modelo específico, incluyendo precio y tallas disponibles cuando existan datos reales. **La visualización debe ser horizontal**, permitiendo ver en detalle **las tallas disponibles por tienda**. Los **datos y las fotografías deben ser reales y obtenidos mediante scraping**.

El sistema debe mostrar una lista comparativa de tiendas para un modelo específico, incluyendo precio y tallas disponibles cuando existan datos reales.

**RF‑03 – Enlaces reales a tiendas**
El sistema debe mostrar enlaces externos únicamente cuando exista una URL real y validada.

**RF‑04 – Transparencia de fuente**
El sistema debe indicar claramente la tienda de origen de cada precio y disponibilidad mostrada.

**RF‑05 – Estados del sistema**
El sistema debe mostrar estados diferenciados para:

* Carga de datos
* Sin resultados (empty state)
* Error de carga o datos

**RF‑06 – Regla de frescura de datos**
El sistema debe indicar el estado de actualización de los datos según la fecha `last_checked_at`:

* 0–7 días: Actualizado
* 8–30 días: Puede estar desactualizado
* Más de 30 días: Desactualizado

---

### 3.2 Requerimientos no funcionales

**RNF‑01 – Veracidad de datos**
El sistema no debe mostrar datos que no existan o no hayan sido verificados.

**RNF‑02 – Transparencia**
El sistema debe comunicar explícitamente cuando no existe información disponible.

**RNF‑03 – Usabilidad**
La experiencia debe ser rápida, directa y con mínima fricción cognitiva.

**RNF‑04 – Rendimiento**
Las búsquedas deben responder en un tiempo percibido como inmediato para el usuario en condiciones normales de red.

**RNF‑05 – Escalabilidad conceptual**
La estructura de datos debe permitir agregar nuevas tiendas y modelos de manera **automática**, sin necesidad de rediseñar el sistema. Se consideran **APIs públicas e integraciones externas** para asegurar la veracidad del MVP, limitado únicamente a **zapatillas en tendencia** y no a la totalidad del mercado.

La estructura de datos debe permitir agregar nuevas tiendas y modelos sin rediseñar el sistema.

---

## 4. Interfaces Externas

### 4.1 Interfaz de usuario

* Buscador visible como punto de entrada principal
* Resultados presentados en formato comparativo
* CTA como enlaces externos claramente diferenciados

### 4.2 Interfaces de datos

* Dataset estructurado (JSON / base de datos)
* Fuente única de verdad

No se consideran APIs públicas ni integraciones externas en el MVP.

---

## 5. Reglas de negocio

* Si no hay datos reales, se muestra un empty state honesto
* Si no hay imagen real, no se muestra imagen
* Si no hay link real, no se muestra CTA
* La UI nunca debe sugerir cobertura inexistente

---

## 6. Supuestos y dependencias

* El dataset inicial será **limitado pero real**, compuesto únicamente por zapatillas en tendencia
* La carga de datos será **automática pero acotada** en la fase MVP
* La **automatización forma parte del alcance de este documento** y no se considera una fase futura externa

---

## 7. Requerimientos fuera de alcance

* Compra dentro de la plataforma
* Gestión de pagos
* Login y perfiles de usuario
* Reviews, ratings o contenido editorial
* Exploración tipo catálogo

---

## 8. Criterios de aceptación (alto nivel)

El sistema se considera exitoso si:

* El usuario puede encontrar rápidamente dónde comprar un modelo específico
* El usuario confía en la información presentada
* El sistema comunica claramente sus límites y cobertura

---

## 9. Control de cambios

Cualquier modificación a estos requerimientos debe:

* Justificarse con evidencia
* Mantener coherencia con la Fuente de la Verdad
* Actualizar este documento explícitamente

---

**Fin del documento**
