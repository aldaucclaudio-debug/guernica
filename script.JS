let totalIngresos = 0;
let totalGastos = 0;

const montoTotalElemento = document.getElementById('monto-total');
const inputIngresoConcepto = document.getElementById('ingreso-concepto');
const inputIngresoMonto = document.getElementById('ingreso-monto');
const btnIngreso = document.getElementById('btn-ingreso');
const listaIngresos = document.getElementById('lista-ingresos');

const inputGastoConcepto = document.getElementById('gasto-concepto');
const inputGastoMonto = document.getElementById('gasto-monto');
const btnGasto = document.getElementById('btn-gasto');
const listaGastos = document.getElementById('lista-gastos');

const formateadorMoneda = new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
});

function limpiarYConvertirNumero(valorTexto) {
    if (typeof valorTexto !== 'string') valorTexto = String(valorTexto);
    const textoLimpio = valorTexto.replace(/\./g, '');
    return parseFloat(textoLimpio);
}

function obtenerFechaHoraActual() {
    const ahora = new Date();
    const dia = String(ahora.getDate()).padStart(2, '0');
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    return `${dia}/${mes} ${horas}:${minutos}`;
}

function actualizarBalance() {
    const balanceNeto = totalIngresos - totalGastos;
    montoTotalElemento.textContent = `$${formateadorMoneda.format(balanceNeto)}`;

    if (balanceNeto < 0) {
        montoTotalElemento.style.color = 'var(--color-gasto)';
    } else if (balanceNeto > 0) {
        montoTotalElemento.style.color = 'var(--color-ingreso)';
    } else {
        montoTotalElemento.style.color = 'var(--text-main)';
    }
}

function cambiarPestaña(tipo) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));

    if (tipo === 'ingresos') {
        document.querySelector('button[onclick*="ingresos"]').classList.add('active');
        document.getElementById('pane-ingresos').classList.add('active');
    } else {
        document.querySelector('button[onclick*="gastos"]').classList.add('active');
        document.getElementById('pane-gastos').classList.add('active');
    }
}

// --- FUNCIÓN CLAVE: EDITAR MOVIMIENTO ---
function editarMovimiento(liElemento, tipo) {
    // Recuperamos los valores actuales que guardamos en el elemento
    const conceptoActual = liElemento.dataset.concepto;
    const montoActual = parseFloat(liElemento.dataset.monto);

    // Pedimos el nuevo concepto
    const nuevoConcepto = prompt("Editar concepto:", conceptoActual);
    if (nuevoConcepto === null) return; // Si cancela, no hace nada
    const conceptoLimpio = nuevoConcepto.trim();

    // Pedimos el nuevo monto
    const nuevoMontoTexto = prompt("Editar monto (podés usar puntos):", formateadorMoneda.format(montoActual));
    if (nuevoMontoTexto === null) return;
    const nuevoMonto = limpiarYConvertirNumero(nuevoMontoTexto);

    // Validación
    if (conceptoLimpio === '' || isNaN(nuevoMonto) || nuevoMonto <= 0) {
        alert('Datos inválidos. No se aplicaron los cambios.');
        return;
    }

    // Descontamos el valor viejo del total correspondiente y sumamos el nuevo
    if (tipo === 'ingreso') {
        totalIngresos = totalIngresos - montoActual + nuevoMonto;
    } else {
        totalGastos = totalGastos - montoActual + nuevoMonto;
    }

    // Actualizamos los datos internos del elemento HTML
    liElemento.dataset.concepto = conceptoLimpio;
    liElemento.dataset.monto = nuevoMonto;

    // Volvemos a renderizar el contenido visual de la fila manteniendo la hora original
    const colorClase = tipo === 'ingreso' ? 'var(--color-ingreso)' : 'var(--color-gasto)';
    const signo = tipo === 'ingreso' ? '+' : '-';
    const fechaOriginal = liElemento.querySelector('.fecha-texto').textContent;

    liElemento.innerHTML = `
        <div class="info-item" style="flex: 1;">
            <span class="concepto-texto">${conceptoLimpio}</span>
            <span class="fecha-texto">${fechaOriginal}</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
            <span class="monto-item" style="color: ${colorClase}">${signo}$${formateadorMoneda.format(nuevoMonto)}</span>
            <button class="btn-editar-icono" style="background: transparent; border: none; color: var(--text-muted); cursor: pointer; font-size: 1.1rem; padding: 4px;">✏️</button>
        </div>
    `;

    // Volvemos a asignarle el evento al botón de edición del nuevo diseño
    liElemento.querySelector('.btn-editar-icono').addEventListener('click', () => {
        editarMovimiento(liElemento, tipo);
    });

    // Refrescamos la pantalla general
    actualizarBalance();
}

// Agregar Ingresos
btnIngreso.addEventListener('click', () => {
    const concepto = inputIngresoConcepto.value.trim();
    const montoTexto = inputIngresoMonto.value.trim();
    const monto = limpiarYConvertirNumero(montoTexto);

    if (concepto === '' || isNaN(monto) || monto <= 0) {
        alert('Por favor, completa los campos con un monto válido.');
        return;
    }

    totalIngresos += monto;
    const timestamp = obtenerFechaHoraActual();

    const nuevoItem = document.createElement('li');
    // Guardamos los datos puros en el HTML para poder editarlos después fácilmente
    nuevoItem.dataset.concepto = concepto;
    nuevoItem.dataset.monto = monto;
    
    nuevoItem.innerHTML = `
        <div class="info-item" style="flex: 1;">
            <span class="concepto-texto">${concepto}</span>
            <span class="fecha-texto">${timestamp}</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
            <span class="monto-item" style="color: var(--color-ingreso)">+$${formateadorMoneda.format(monto)}</span>
            <button class="btn-editar-icono" style="background: transparent; border: none; color: var(--text-muted); cursor: pointer; font-size: 1.1rem; padding: 4px;">✏️</button>
        </div>
    `;

    // Escuchador para cuando toques el lapicito
    nuevoItem.querySelector('.btn-editar-icono').addEventListener('click', () => {
        editarMovimiento(nuevoItem, 'ingreso');
    });

    listaIngresos.appendChild(nuevoItem);
    inputIngresoConcepto.value = '';
    inputIngresoMonto.value = '';
    actualizarBalance();
});

// Agregar Gastos
btnGasto.addEventListener('click', () => {
    const concepto = inputGastoConcepto.value.trim();
    const montoTexto = inputGastoMonto.value.trim();
    const monto = limpiarYConvertirNumero(montoTexto);

    if (concepto === '' || isNaN(monto) || monto <= 0) {
        alert('Por favor, completa los campos con un monto válido.');
        return;
    }

    totalGastos += monto;
    const timestamp = obtenerFechaHoraActual();

    const nuevoItem = document.createElement('li');
    nuevoItem.dataset.concepto = concepto;
    nuevoItem.dataset.monto = monto;

    nuevoItem.innerHTML = `
        <div class="info-item" style="flex: 1;">
            <span class="concepto-texto">${concepto}</span>
            <span class="fecha-texto">${timestamp}</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
            <span class="monto-item" style="color: var(--color-gasto)">-$${formateadorMoneda.format(monto)}</span>
            <button class="btn-editar-icono" style="background: transparent; border: none; color: var(--text-muted); cursor: pointer; font-size: 1.1rem; padding: 4px;">✏️</button>
        </div>
    `;

    nuevoItem.querySelector('.btn-editar-icono').addEventListener('click', () => {
        editarMovimiento(nuevoItem, 'gasto');
    });

    listaGastos.appendChild(nuevoItem);
    inputGastoConcepto.value = '';
    inputGastoMonto.value = '';
    actualizarBalance();
});